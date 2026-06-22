import prisma from '../../config/database';


export interface ProjectStats {
    projectId: string;
    projectName: string;
    description: string;
    paperCount: number;
    creditsUsed: number;
    lastUpdated: Date;
    status: string;
    paperStatus: {
        total: number;
        processed: number;
        failed: number;
        processing: number;
    };
    llmFinished: boolean; // True if intent/query stages are done
}

export class AdminProjectsService {
    /**
     * Get list of projects with detailed stats for a specific user
     */
    static async getUserProjectsWithStats(userId: string): Promise<ProjectStats[]> {

        // 1. Fetch active Credit Multiplier (USD -> Credits)
        const activeMultiplier = await prisma.creditsMultiplierHistory.findFirst({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' }
        });
        const multiplier = activeMultiplier?.usdToCreditsMultiplier || 100; // Default to 100 if not set

        // 2. Fetch Projects with Relations
        const projects = await prisma.userProject.findMany({
            where: { userId },
            include: {
                candidatePapers: true,
                llmUsageLogs: true, // Project-level logs
            },
            orderBy: { createdAt: 'desc' }
        });

        // 3. Aggregate Stats
        const stats: ProjectStats[] = await Promise.all(projects.map(async (project) => {

            // Calculate Credits Used
            // Sum of project-level logs + paper-level logs (via relation if needed, but logs should have projectId set)
            // Note: llmUsageLogs on project includes all logs where projectId is set.
            const totalCostUsd = project.llmUsageLogs.reduce((sum, log) => sum + (log.totalCostUsd || 0), 0);
            const creditsUsed = totalCostUsd * multiplier;

            // Calculate Paper Status
            const paperStatus = {
                total: project.candidatePapers.length,
                processed: project.candidatePapers.filter(p => p.processingStatus === 'EVALUATED').length,
                failed: project.candidatePapers.filter(p => p.processingStatus.startsWith('FAILED')).length,
                processing: project.candidatePapers.filter(p => p.processingStatus === 'UNDER_PROCESSING').length
            };

            // Determine if LLM stages are finished
            // Simply check status flags
            const llmFinished = project.intentProcessedStatus === 'EVALUATED' || project.intentProcessedStatus === 'FAILED_OTHER' || project.intentProcessedStatus === 'FAILED_INSUFFICIENT_CREDITS';

            return {
                projectId: project.id,
                projectName: project.projectName,
                description: project.userIdea,
                paperCount: paperStatus.total,
                creditsUsed: parseFloat(creditsUsed.toFixed(2)),
                lastUpdated: project.updatedAt,
                status: project.intentProcessedStatus,
                paperStatus,
                llmFinished
            };
        }));

        return stats;
    }
}
