// services/projects.service.ts
import api, { type ApiResponse, handleApiError } from './api';

export interface Project {
    id: string;
    userId: string;
    name: string;
    description: string;
    userIdea: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'FAILED_NO_CREDITS' | 'NOT_INITIATED';

    // AI Evaluation Fields
    problemStatement?: string;
    methodologies?: string[];
    applicationDomains?: string[];
    constraints?: string[];
    contributionTypes?: string[];
    keywordsSeed?: string[];
    expandedKeywords?: string[];
    booleanQuery?: string;
    searchQueries?: string[];

    // Status Fields
    intentProcessedStatus?: string;
    searchQueryProcessedStatus?: string;

    // Legacy intent field (for backward compatibility)
    intent?: {
        problem: string;
        solution: string;
        novelty: string;
        impact: string;
    };

    paperCount?: number;
    creditsUsed?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateProjectData {
    name: string;
    description: string;
    userIdea: string;
}

export interface UpdateProjectData {
    name?: string;
    description?: string;
    userIdea?: string;
}

export class ProjectsService {
    /**
     * Helper to map Backend Project (DB Schema) to Frontend Project (UI Interface)
     */
    private static mapBackendToFrontend(backendProject: any): Project {
        return {
            id: backendProject.id,
            userId: backendProject.userId,
            name: backendProject.projectName || backendProject.name || 'Untitled Project',
            description: backendProject.userIdea || backendProject.description || '',
            userIdea: backendProject.userIdea || '',
            status: ProjectsService.mapStatus(backendProject.intentProcessedStatus),
            intentProcessedStatus: backendProject.intentProcessedStatus,
            searchQueryProcessedStatus: backendProject.searchQueryProcessedStatus,

            // AI Evaluation Fields
            problemStatement: backendProject.problemStatement || undefined,
            methodologies: backendProject.methodologies || [],
            applicationDomains: backendProject.applicationDomains || [],
            constraints: backendProject.constraints || [],
            contributionTypes: backendProject.contributionTypes || [],
            keywordsSeed: backendProject.keywordsSeed || [],
            expandedKeywords: backendProject.expandedKeywords || [],
            booleanQuery: backendProject.booleanQuery || undefined,
            searchQueries: backendProject.searchQueries || [],

            // Legacy intent field
            intent: {
                problem: backendProject.problemStatement || '',
                solution: '',
                novelty: '',
                impact: ''
            },

            paperCount: backendProject.paperCount || backendProject.candidatePapers?.length || 0,
            creditsUsed: 0,
            createdAt: backendProject.createdAt,
            updatedAt: backendProject.updatedAt
        };
    }

    private static mapStatus(backendStatus: string): Project['status'] {
        switch (backendStatus) {
            case 'NOT_INITIATED': return 'PENDING';
            case 'RE_INITIATED': return 'PROCESSING';  // NEW: Retry in progress
            case 'UNDER_PROCESSING': return 'PROCESSING';
            case 'EVALUATED': return 'COMPLETED';
            case 'FAILED_INSUFFICIENT_CREDITS': return 'FAILED_NO_CREDITS';
            case 'FAILED_OTHER': return 'FAILED';
            default: return 'PENDING';
        }
    }

    /**
     * Map Stats API response to Frontend Payload
     */
    private static mapStatsToFrontend(stats: any, userId: string): Project {
        return {
            id: stats.projectId,
            userId: userId,
            name: stats.projectName,
            description: stats.description,
            userIdea: stats.description,
            status: ProjectsService.mapStatus(stats.intentStatus),  // Use intentStatus
            intentProcessedStatus: stats.intentStatus,              // NEW: Separate intent status
            searchQueryProcessedStatus: stats.queryStatus,          // NEW: Separate query status

            // AI Evaluation Fields (not available in stats API)
            problemStatement: undefined,
            methodologies: [],
            applicationDomains: [],
            constraints: [],
            contributionTypes: [],
            keywordsSeed: [],
            booleanQuery: undefined,
            searchQueries: [],

            // Legacy intent field
            intent: {
                problem: '',
                solution: '',
                novelty: '',
                impact: ''
            },

            paperCount: stats.paperCount,
            creditsUsed: stats.creditsUsed,
            createdAt: stats.createdAt || stats.lastUpdated,
            updatedAt: stats.lastUpdated
        };
    }

    /**
     * Get all projects for current user
     * @endpoint GET /v1/user-projects/stats
     */
    static async getMyProjects(): Promise<Project[]> {
        try {
            // Updated to use the Stats API
            const response = await api.get<ApiResponse<{ userId: string; projects: any[] }>>('/user-projects/stats');
            const { userId, projects } = response.data.data;

            return projects.map(p => ProjectsService.mapStatsToFrontend(p, userId));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Get single project by ID
     * @endpoint GET /v1/user-projects/:projectId
     */
    static async getProjectById(projectId: string): Promise<Project> {
        try {
            const response = await api.get<ApiResponse<{ project: any }>>(`/user-projects/${projectId}`);
            return ProjectsService.mapBackendToFrontend(response.data.data.project);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Create new project (async - returns jobId)
     * @endpoint POST /v1/user-projects/create-project
     */
    static async createProject(data: CreateProjectData): Promise<{ project: Project; jobId: string }> {
        try {
            // Map frontend field names to backend field names
            const backendPayload = {
                projectName: data.name,
                userIdea: data.userIdea || data.description
            };

            const response = await api.post<ApiResponse<{ project: any; jobId: string }>>(
                '/user-projects/create-project',
                backendPayload
            );
            return {
                project: ProjectsService.mapBackendToFrontend(response.data.data.project),
                jobId: response.data.data.jobId
            };
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Update existing project
     * @endpoint PATCH /v1/user-projects/:id
     */
    static async updateProject(projectId: string, data: UpdateProjectData): Promise<Project> {
        try {
            const response = await api.patch<ApiResponse<{ project: any }>>(
                `/user-projects/${projectId}`,
                data
            );
            return ProjectsService.mapBackendToFrontend(response.data.data.project);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Delete project (cascade deletes papers)
     * @endpoint DELETE /v1/user-projects/:id
     */
    static async deleteProject(projectId: string): Promise<void> {
        try {
            await api.delete(`/user-projects/${projectId}`);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Start/Retry Intent Analysis
     * @endpoint POST /v1/stages/intent
     */
    static async reprocessIntent(projectId: string): Promise<void> {
        try {
            await api.post(`/stages/intent`, { projectId });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Start/Retry Search Query Generation
     * @endpoint POST /v1/stages/search-queries
     */
    static async reprocessSearchQueries(projectId: string): Promise<void> {
        try {
            await api.post(`/stages/search-queries`, { projectId });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Export project report to Excel
     * @endpoint GET /v1/user-projects/:projectId/export
     */
    static async exportProject(projectId: string): Promise<Blob> {
        try {
            const response = await api.get(`/user-projects/${projectId}/export`, {
                responseType: 'blob',
            });
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }
}
