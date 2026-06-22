// services/projects.service.ts
import api, { ApiResponse, handleApiError } from './api';
import type { Project, CreateProjectData, UpdateProjectData } from '../types/project.types';

export class ProjectsService {
    /**
     * Get all projects for the current user
     * @endpoint GET /v1/user-projects/my-projects
     */
    static async getMyProjects(): Promise<Project[]> {
        try {
            const response = await api.get<ApiResponse<{ projects: Project[] }>>('/user-projects/my-projects');
            return response.data.data.projects;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Get a single project by ID
     * @endpoint GET /v1/user-projects/:projectId
     */
    static async getProjectById(projectId: string): Promise<Project> {
        try {
            const response = await api.get<ApiResponse<{ project: Project }>>(`/user-projects/${projectId}`);
            return response.data.data.project;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Create a new project
     * @endpoint POST /v1/user-projects/create-project
     * @returns 202 Accepted with jobId (async processing)
     */
    static async createProject(data: CreateProjectData): Promise<{ project: Project; jobId: string }> {
        try {
            const response = await api.post<ApiResponse<{ project: Project; jobId: string }>>(
                '/user-projects/create-project',
                data
            );
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Update an existing project
     * @endpoint PATCH /v1/user-projects/:id
     */
    static async updateProject(projectId: string, data: UpdateProjectData): Promise<Project> {
        try {
            const response = await api.patch<ApiResponse<{ project: Project }>>(
                `/user-projects/${projectId}`,
                data
            );
            return response.data.data.project;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Delete a project (cascade deletes papers)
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
     * Export project report to Excel
     * @endpoint GET /v1/user-projects/:projectId/export
     * @returns Blob for file download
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
