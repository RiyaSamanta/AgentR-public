import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis';
import prisma from '../config/database';
import logger from '../config/logger';
import { processIntent } from '../services/intent/intent.service';
import { processQueries } from '../services/queries/queries.service';
import { logLlmUsage } from '../services/llmUsageLogger.service';
import { projectQueue, emailQueue, JOB_NAMES } from '../queues'; // Update imports


import { JobStatus } from '@prisma/client';

// Helper to update BackgroundJob status
async function updateJobStatus(jobId: string, status: JobStatus, failureReason?: string, bullJobId?: string) {
    await prisma.backgroundJob.update({
        where: { id: jobId },
        data: {
            status,
            failureReason,
            bullJobId,
        },
    });
}

// Check Credits Helper
async function hasSufficientCredits(userId: string, estimatedCost: number = 0.5): Promise<boolean> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { aiCreditsBalance: true },
    });
    return (user?.aiCreditsBalance || 0) >= estimatedCost;
}

export const projectWorker = new Worker('project-init-queue', async (job: Job) => {
    const { backgroundJobId, projectId, userId, stageData } = job.data;

    logger.info({ action: 'project_worker_start', jobId: job.id, backgroundJobId });

    try {
        // 1. Update status to PROCESSING
        await updateJobStatus(backgroundJobId, 'PROCESSING', undefined, job.id);

        // 2. ORPHAN CHECK - Verify project still exists and is not deleted
        const project = await prisma.userProject.findUnique({
            where: { id: projectId },
            select: { id: true, isDeleted: true }
        });

        if (!project || project.isDeleted) {
            // Project was deleted - mark job as FAILED_ORPHAN
            await updateJobStatus(
                backgroundJobId,
                'FAILED_ORPHAN',
                project?.isDeleted ? 'Project was deleted by user' : 'Project not found'
            );
            logger.warn({
                action: 'project_orphaned',
                jobId: job.id,
                projectId,
                reason: project?.isDeleted ? 'deleted' : 'not_found'
            });
            return; // Exit early - don't call LLM
        }

        // 3. Identify Task Type
        if (job.name === JOB_NAMES.PROJECT_INIT_INTENT) {

            // Update project status to UNDER_PROCESSING
            await prisma.userProject.update({
                where: { id: projectId },
                data: { intentProcessedStatus: 'UNDER_PROCESSING' }
            });

            // Check Credits (Conservative estimate check before expensive call)
            if (!(await hasSufficientCredits(userId, 0.5))) { // e.g. 0.5 credits min
                throw new Error('INSUFFICIENT_CREDITS');
            }

            // Run Stage 1: Intent
            const output = await processIntent({ abstract: stageData.abstract });

            // DEBUG: Log usage data
            console.log('🔍 [INTENT] Usage data:', JSON.stringify(output.usage, null, 2));
            if (!output.usage) {
                logger.warn({ action: 'intent_missing_usage', projectId, backgroundJobId });
            }

            // 3. Save Output using Transaction (Update Project Fields)
            await prisma.userProject.update({
                where: { id: projectId },
                data: {
                    userIdea: output.output.abstract, // Sync abstract if changed
                    intentProcessedStatus: 'EVALUATED',
                    problemStatement: output.output.problem, // Save problem statement
                    methodologies: output.output.methodologies,
                    applicationDomains: output.output.applicationDomains,
                    constraints: output.output.constraints,
                    contributionTypes: output.output.contributionTypes,
                    keywordsSeed: output.output.keywords_seed
                }
            });

            // 4. Log Usage (Deducts Credits)
            if (output.usage) {
                console.log('✅ [INTENT] Logging usage for project:', projectId);
                await logLlmUsage({
                    userId,
                    projectId,
                    stage: 'intent',
                    modelName: output.usage.modelName,
                    provider: 'openai',
                    inputTokens: output.usage.inputTokens,
                    outputTokens: output.usage.outputTokens,
                    totalTokens: output.usage.totalTokens,
                    durationMs: output.usage.durationMs,
                    requestId: output.usage.requestId,
                    status: 'success'
                });
            } else {
                console.error('❌ [INTENT] No usage data - costs will NOT be logged!');
                logger.error({ action: 'intent_no_usage_data', projectId, backgroundJobId });
            }

            // 5. Mark Intent Job as Completed FIRST
            await updateJobStatus(backgroundJobId, 'COMPLETED', undefined, job.id);

            // 6. Trigger Next Job: Query Generation (ONLY if Intent succeeded)
            // Create BackgroundJob Record for Stage 2
            const nextJobRecord = await prisma.backgroundJob.create({
                data: {
                    userId,
                    projectId,
                    jobType: 'PROJECT_INIT_QUERY',
                    status: 'PENDING'
                }
            });

            // Add to Queue
            await projectQueue.add(JOB_NAMES.PROJECT_INIT_QUERY, {
                backgroundJobId: nextJobRecord.id,
                projectId,
                userId,
                stageData: {
                    // Pass formatted Stage 1 output to Stage 2
                    abstract: output.output.abstract,
                    problem: output.output.problem,
                    methodologies: output.output.methodologies,
                    applicationDomains: output.output.applicationDomains,
                    constraints: output.output.constraints,
                    contributionTypes: output.output.contributionTypes,
                    keywords_seed: output.output.keywords_seed
                }
            });

        } else if (job.name === JOB_NAMES.PROJECT_INIT_QUERY) {

            // Update project status to UNDER_PROCESSING
            await prisma.userProject.update({
                where: { id: projectId },
                data: { searchQueryProcessedStatus: 'UNDER_PROCESSING' }
            });

            // Check Credits
            if (!(await hasSufficientCredits(userId, 0.5))) {
                throw new Error('INSUFFICIENT_CREDITS');
            }

            // Run Stage 2: Queries
            const result = await processQueries(stageData);

            // DEBUG: Log usage data
            console.log('🔍 [QUERIES] Usage data:', JSON.stringify(result.usage, null, 2));
            if (!result.usage) {
                logger.warn({ action: 'queries_missing_usage', projectId, backgroundJobId });
            }

            // Save to DB
            await prisma.userProject.update({
                where: { id: projectId },
                data: {
                    searchQueryProcessedStatus: 'EVALUATED',
                    booleanQuery: result.output.booleanQuery,
                    expandedKeywords: result.output.expandedKeywords,
                    searchQueries: result.output.searchQueries as any, // Cast to Json
                }
            });

            // Log Usage (Deducts Credits)
            if (result.usage) {
                console.log('✅ [QUERIES] Logging usage for project:', projectId);
                await logLlmUsage({
                    userId,
                    projectId,
                    stage: 'queries',
                    modelName: result.usage.modelName,
                    provider: 'openai',
                    inputTokens: result.usage.inputTokens,
                    outputTokens: result.usage.outputTokens,
                    totalTokens: result.usage.totalTokens,
                    durationMs: result.usage.durationMs,
                    requestId: result.usage.requestId,
                    status: 'success'
                });
            } else {
                console.error('❌ [QUERIES] No usage data - costs will NOT be logged!');
                logger.error({ action: 'queries_no_usage_data', projectId, backgroundJobId });
            }

            // Mark Query Job as Completed
            await updateJobStatus(backgroundJobId, 'COMPLETED', undefined, job.id);

            // Trigger Email Notification (Next Step)
            const emailJob = await prisma.backgroundJob.create({
                data: {
                    userId,
                    projectId,
                    jobType: 'SEND_EMAIL',
                    status: 'PENDING'
                }
            });

            await emailQueue.add(JOB_NAMES.SEND_EMAIL, {
                backgroundJobId: emailJob.id,
                userId,
                projectId,
                type: 'PROJECT_INIT_COMPLETE'
            });
        }



    } catch (error: any) {
        logger.error({ action: 'project_worker_error', error: error.message });

        let status: JobStatus = 'FAILED';
        let isPermanentFailure = false;

        if (error.message === 'INSUFFICIENT_CREDITS') {
            status = 'FAILED_NO_CREDITS';
            isPermanentFailure = true; // Don't retry credit failures
            // Update Project Status based on which stage failed
            await prisma.userProject.update({
                where: { id: projectId },
                data: {
                    intentProcessedStatus: job.name === JOB_NAMES.PROJECT_INIT_INTENT ? 'FAILED_INSUFFICIENT_CREDITS' : undefined,
                    searchQueryProcessedStatus: job.name === JOB_NAMES.PROJECT_INIT_QUERY ? 'FAILED_INSUFFICIENT_CREDITS' : undefined,
                }
            });
        } else {
            // For other errors (FAILED_OTHER)
            await prisma.userProject.update({
                where: { id: projectId },
                data: {
                    intentProcessedStatus: job.name === JOB_NAMES.PROJECT_INIT_INTENT ? 'FAILED_OTHER' : undefined,
                    searchQueryProcessedStatus: job.name === JOB_NAMES.PROJECT_INIT_QUERY ? 'FAILED_OTHER' : undefined,
                }
            });
            // Allow retry for transient errors (network, API timeout, etc.)
            isPermanentFailure = false;
        }

        await updateJobStatus(backgroundJobId, status, error.message, job.id);

        // Only throw error for transient failures (allows BullMQ to retry)
        // Don't throw for permanent failures (prevents wasted retries)
        if (!isPermanentFailure) {
            throw error;
        }
    }

}, { connection: redisConnection });

projectWorker.on('completed', (job) => {
    logger.info(`Job ${job.id} completed!`);
});

projectWorker.on('failed', (job, err) => {
    logger.error(`Job ${job?.id} failed with ${err.message}`);
});
