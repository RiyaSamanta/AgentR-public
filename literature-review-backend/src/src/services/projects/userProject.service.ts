import prisma from '../../config/database';
import { CreateProjectRequest, UpdateProjectRequest, SafeProject } from '../../types/userProject';
import logger from '../../config/logger';

/**
 * Project Service
 * Handles all project-related business logic
 */

/**
 * Create a new project for a user
 * 
 * @param userId - User ID
 * @param data - Project data
 * @returns Created project
 */
export async function createProject(
    userId: string,
    data: CreateProjectRequest
): Promise<SafeProject> {
    const { projectName, userIdea } = data;

    // Create project
    const project = await prisma.userProject.create({
        data: {
            userId,
            projectName,
            userIdea,
        },
    });

    logger.info(`Project created: ${project.id} for user: ${userId}`);

    return project;
}

/**
 * Get all projects for a specific user
 * 
 * @param userId - User ID
 * @returns List of user's projects
 */
export async function getUserProjects(userId: string): Promise<SafeProject[]> {
    const projects = await prisma.userProject.findMany({
        where: {
            userId,
            isDeleted: false // Filter out soft-deleted projects
        },
        orderBy: { createdAt: 'desc' },
    });

    logger.info(`Retrieved ${projects.length} projects for user: ${userId}`);

    return projects;
}

/**
 * Get a specific project by ID
 * 
 * @param projectId - Project ID
 * @param userId - User ID (for authorization)
 * @returns Project
 */
export async function getProjectById(
    projectId: string,
    userId: string
): Promise<SafeProject> {
    const project = await prisma.userProject.findFirst({
        where: {
            id: projectId,
            userId, // Ensure user owns the project
            isDeleted: false // Filter out soft-deleted projects
        },
        include: {
            _count: {
                select: {
                    candidatePapers: {
                        where: { isDeleted: false } // Count only non-deleted papers
                    }
                }
            }
        }
    });

    if (!project) {
        throw new Error('Project not found or access denied');
    }

    return {
        ...project,
        paperCount: project._count.candidatePapers
    };
}

/**
 * Update a project
 * 
 * @param projectId - Project ID
 * @param userId - User ID (for authorization)
 * @param data - Update data
 * @returns Updated project
 */
export async function updateProject(
    projectId: string,
    userId: string,
    data: UpdateProjectRequest
): Promise<SafeProject> {
    // Check if project exists and user owns it
    const existingProject = await prisma.userProject.findFirst({
        where: {
            id: projectId,
            userId,
        },
    });

    if (!existingProject) {
        throw new Error('Project not found or access denied');
    }

    // Update project
    const project = await prisma.userProject.update({
        where: { id: projectId },
        data: {
            ...(data.projectName && { projectName: data.projectName }),
            ...(data.userIdea && { userIdea: data.userIdea }),
        },
    });

    logger.info(`Project updated: ${project.id}`);

    return project;
}

/**
 * Soft delete a project (ACID transaction)
 * Cascades soft delete to all papers and LLM usage logs
 * 
 * @param projectId - Project ID
 * @param userId - User ID (for authorization)
 * @returns Success message
 */
export async function deleteProject(
    projectId: string,
    userId: string
): Promise<{ message: string }> {
    // Check if project exists and user owns it
    const existingProject = await prisma.userProject.findFirst({
        where: {
            id: projectId,
            userId,
            isDeleted: false // Cannot delete already deleted projects
        },
    });

    if (!existingProject) {
        throw new Error('Project not found or access denied');
    }

    // ATOMIC soft delete with cascade (ACID guarantee)
    await prisma.$transaction(async (tx) => {
        const now = new Date();

        // 1. Soft delete the project
        await tx.userProject.update({
            where: { id: projectId },
            data: {
                isDeleted: true,
                deletedAt: now
            }
        });


        // 2. CASCADE: Soft delete all papers
        await tx.candidatePaper.updateMany({
            where: { projectId },
            data: {
                isDeleted: true,
                deletedAt: now
            }
        });

        // 3. Get all paper IDs for this project to cascade LLM usage logs
        const papers = await tx.candidatePaper.findMany({
            where: { projectId },
            select: { id: true }
        });
        const paperIds = papers.map(p => p.id);

        // 4. CASCADE: Mark all LLM usage logs as deleted (both project-level and paper-level)
        await tx.llmUsageLog.updateMany({
            where: {
                OR: [
                    { projectId },
                    { paperId: { in: paperIds } }
                ]
            },
            data: { isDeleted: true }
        });
    });
    // If ANY step fails, ALL changes roll back

    logger.info(`Project soft deleted: ${projectId} (cascaded to papers and usage logs)`);

    return { message: 'Project deleted successfully' };
}

/**
 * Get project count for a user
 * 
 * @param userId - User ID
 * @returns Project count
 */
export async function getUserProjectCount(userId: string): Promise<number> {
    const count = await prisma.userProject.count({
        where: {
            userId,
            isDeleted: false // Count only non-deleted projects
        },
    });

    return count;
}


export interface ProjectStats {
    projectId: string;
    projectName: string;
    description: string;
    paperCount: number;
    creditsUsed: number;
    createdAt: Date;
    lastUpdated: Date;
    intentStatus: string;  // Intent decomposition status
    queryStatus: string;   // Search query generation status
    paperStatus: {
        total: number;
        processed: number;
        failed: number;
        processing: number;
    };
}

/**
 * Get list of projects with detailed stats for a specific user
 */
export async function getUserProjectsWithStats(userId: string): Promise<ProjectStats[]> {

    // 1. Fetch active Credit Multiplier (USD -> Credits)
    const activeMultiplier = await prisma.creditsMultiplierHistory.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' }
    });
    const multiplier = activeMultiplier?.usdToCreditsMultiplier || 100; // Default to 100 if not set

    // 2. Fetch Projects with Relations
    const projects = await prisma.userProject.findMany({
        where: {
            userId,
            isDeleted: false // Only non-deleted projects
        },
        include: {
            candidatePapers: {
                where: { isDeleted: false } // Only non-deleted papers
            },
            llmUsageLogs: {
                // where: { isDeleted: false } // Only non-deleted logs
            },
        },
        orderBy: { createdAt: 'desc' }
    });

    // 3. Aggregate Stats
    const stats: ProjectStats[] = await Promise.all(projects.map(async (project) => {

        // Calculate Credits Used
        // Sum of project-level logs + paper-level logs (via relation if needed, but logs should have projectId set)
        const totalCostUsd = project.llmUsageLogs.reduce((sum, log) => sum + (log.totalCostUsd || 0), 0);
        const creditsUsed = totalCostUsd * multiplier;

        // Calculate Paper Status
        const paperStatus = {
            total: project.candidatePapers.length,
            processed: project.candidatePapers.filter(p => p.processingStatus === 'EVALUATED').length,
            failed: 0, // Need to define failure criteria for papers
            processing: 0 // Cannot easily determine 'processing' without job table join, simplified for now
        };

        return {
            projectId: project.id,
            projectName: project.projectName,
            description: project.userIdea,
            paperCount: paperStatus.total,
            creditsUsed: parseFloat(creditsUsed.toFixed(2)),
            createdAt: project.createdAt,
            lastUpdated: project.updatedAt,
            intentStatus: project.intentProcessedStatus,
            queryStatus: project.searchQueryProcessedStatus,
            paperStatus
        };
    }));

    return stats;
}
