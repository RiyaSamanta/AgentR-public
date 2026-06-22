// hooks/useProjects.ts
import { useState, useCallback, useEffect } from 'react';
import { ProjectsService, type Project, type CreateProjectData, type UpdateProjectData } from '../services/projects.service';

export function useProjects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProjects = useCallback(async (silent = false) => {
        if (!silent) setIsLoading(true);
        setError(null);

        try {
            const data = await ProjectsService.getMyProjects();
            setProjects(data);
        } catch (err) {
            console.error('❌ [API Error] Failed to fetch projects:', err);
            // Only set error if not silent, to avoid annoying popups during background refresh
            if (!silent) {
                setError(err instanceof Error ? err.message : 'Failed to fetch projects');
            }
        } finally {
            if (!silent) setIsLoading(false);
        }
    }, []);

    // Smart Polling: Automatically refresh if any project is in a processing state
    useEffect(() => {
        const hasActiveJobs = projects.some(p => {
            const isIntentProcessing = p.intentProcessedStatus === 'RE_INITIATED' || p.intentProcessedStatus === 'UNDER_PROCESSING';
            const isQueryProcessing = p.searchQueryProcessedStatus === 'RE_INITIATED' || p.searchQueryProcessedStatus === 'UNDER_PROCESSING';
            return isIntentProcessing || isQueryProcessing;
        });

        if (hasActiveJobs) {
            const intervalId = setInterval(() => {
                fetchProjects(true); // Silent fetch
            }, 5000); // Poll every 5 seconds

            return () => clearInterval(intervalId);
        }
    }, [projects, fetchProjects]);

    const createProject = useCallback(async (data: CreateProjectData): Promise<{ project: Project; jobId: string }> => {
        setError(null);

        try {
            const result = await ProjectsService.createProject(data);
            setProjects((prev) => [result.project, ...prev]);
            return result;  // Return full result object
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to create project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const updateProject = useCallback(async (projectId: string, data: UpdateProjectData): Promise<void> => {
        setError(null);

        try {
            const updatedProject = await ProjectsService.updateProject(projectId, data);
            setProjects((prev) =>
                prev.map((p) => (p.id === projectId ? updatedProject : p))
            );
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const deleteProject = useCallback(async (projectId: string): Promise<void> => {
        setError(null);

        try {
            await ProjectsService.deleteProject(projectId);
            setProjects((prev) => prev.filter((p) => p.id !== projectId));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete project';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const exportProject = useCallback(async (projectId: string, projectName: string): Promise<void> => {
        setError(null);

        try {
            const blob = await ProjectsService.exportProject(projectId);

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
