// hooks/useProjects.ts
import { useState, useCallback } from 'react';
import { ProjectsService } from '../services/projects.service';
import type { Project, CreateProjectData, UpdateProjectData } from '../types/project.types';

export function useProjects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Fetch all projects for the current user
     */
    const fetchProjects = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const data = await ProjectsService.getMyProjects();
            setProjects(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch projects');
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Create a new project
     * Returns jobId for monitoring async processing
     */
    const createProject = useCallback(async (data: CreateProjectData): Promise<string> => {
        setError(null);

        try {
            const result = await ProjectsService.createProject(data);
            // Add new project to list (with PENDING status)
            setProjects((prev) => [result.project, ...prev]);
            return result.jobId;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to create project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    /**
     * Update an existing project
     */
    const updateProject = useCallback(async (projectId: string, data: UpdateProjectData): Promise<void> => {
        setError(null);

        try {
            const updatedProject = await ProjectsService.updateProject(projectId, data);
            // Update project in list
            setProjects((prev) =>
                prev.map((p) => (p.id === projectId ? updatedProject : p))
            );
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    /**
     * Delete a project
     */
    const deleteProject = useCallback(async (projectId: string): Promise<void> => {
        setError(null);

        try {
            await ProjectsService.deleteProject(projectId);
            // Remove project from list
            setProjects((prev) => prev.filter((p) => p.id !== projectId));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    /**
     * Export project to Excel
     */
    const exportProject = useCallback(async (projectId: string, projectName: string): Promise<void> => {
        setError(null);

        try {
            const blob = await ProjectsService.exportProject(projectId);

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${projectName.replace(/[^a-z0-9]/gi, '_')}_report.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to export project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    return {
        projects,
        isLoading,
        error,
        fetchProjects,
        createProject,
        updateProject,
        deleteProject,
        exportProject,
    };
}
