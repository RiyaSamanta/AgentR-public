// types/project.types.ts

/**
 * Project status from backend
 */
export type ProjectStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'FAILED_NO_CREDITS';

/**
 * Project entity (matches backend response)
 */
export interface Project {
    id: string;
    userId: string;
    name: string;
    description: string;
    userIdea: string;
    status: ProjectStatus;

    // LLM Analysis Results (populated after processing)
    intent?: {
        problem: string;
        solution: string;
        novelty: string;
        impact: string;
    };
    queries?: string[];

    // Metadata
    paperCount?: number;
    creditsUsed?: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * Create project request data
 * @endpoint POST /v1/user-projects/create-project
 */
export interface CreateProjectData {
    name: string;
    description: string;
    userIdea: string;
}

/**
 * Update project request data
 * @endpoint PATCH /v1/user-projects/:id
 */
export interface UpdateProjectData {
    name?: string;
    description?: string;
    userIdea?: string;
}

/**
 * Project list item (for dashboard)
 */
export interface ProjectListItem {
    id: string;
    name: string;
    description: string;
    status: ProjectStatus;
    paperCount: number;
    creditsUsed: number;
    createdAt: string;
}
