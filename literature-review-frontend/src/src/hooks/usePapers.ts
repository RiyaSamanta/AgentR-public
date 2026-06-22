// hooks/usePapers.ts
import { useState, useCallback } from 'react';
import { PapersService, type Paper } from '../services/papers.service';

export function usePapers(projectId?: string) {
    const [papers, setPapers] = useState<Paper[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchPapers = useCallback(async (silent = false) => {
        if (!projectId) return;

        if (!silent) setIsLoading(true);
        setError(null);

        try {
            const data = await PapersService.getProjectPapers(projectId);
            setPapers(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch papers');
        } finally {
            if (!silent) setIsLoading(false);
        }
    }, [projectId]);

    const deletePaper = useCallback(async (paperId: string) => {
        try {
            await PapersService.deletePaper(paperId);
            setPapers(prev => prev.filter(p => p.id !== paperId));
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to delete paper';
            setError(msg);
            throw new Error(msg);
        }
    }, []);

    const uploadPapers = useCallback(async (files: File[]) => {
        if (!projectId) return;

        setError(null);
        try {
            const result = await PapersService.uploadPapers(projectId, files);
            // Refresh list to show new papers (status might be pending)
            await fetchPapers();
            return result;
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to upload papers';
            setError(msg);
            throw new Error(msg);
        }
    }, [projectId, fetchPapers]);

    return {
        papers,
        isLoading,
        error,
        fetchPapers,
        deletePaper,
        uploadPapers,
    };
}
