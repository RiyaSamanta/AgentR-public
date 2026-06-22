// hooks/useJobs.ts
import { useState, useRef, useCallback, useEffect } from 'react';
import { JobsService, type Job } from '../services/jobs.service';

const POLL_INTERVAL = 3000; // 3 seconds

export function useJobs() {
    const [activeJobs, setActiveJobs] = useState<Record<string, Job>>({});
    const pollTimers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            Object.values(pollTimers.current).forEach(clearInterval);
        };
    }, []);

    const stopPolling = useCallback((jobId: string) => {
        if (pollTimers.current[jobId]) {
            clearInterval(pollTimers.current[jobId]);
            delete pollTimers.current[jobId];
        }
    }, []);

    const startPolling = useCallback((jobId: string, onComplete?: (job: Job) => void, onError?: (error: string) => void) => {
        // Clear existing timer if any
        stopPolling(jobId);

        const checkStatus = async () => {
            try {
                const job = await JobsService.getJob(jobId);
                setActiveJobs(prev => ({ ...prev, [jobId]: job }));

                if (job.status === 'COMPLETED') {
                    stopPolling(jobId);
                    if (onComplete) onComplete(job);
                } else if (job.status === 'FAILED') {
                    stopPolling(jobId);
                    if (onError) onError(job.error || 'Job failed');
                }
            } catch (error) {
                stopPolling(jobId);
                if (onError) onError(error instanceof Error ? error.message : 'Failed to check job status');
            }
        };

        // Initial check
        checkStatus();

        // Start polling
        pollTimers.current[jobId] = setInterval(checkStatus, POLL_INTERVAL);
    }, [stopPolling]);

    const trackJob = useCallback((initialJob: Job, onComplete?: (job: Job) => void, onError?: (error: string) => void) => {
        setActiveJobs(prev => ({ ...prev, [initialJob.id]: initialJob }));

        if (initialJob.status !== 'COMPLETED' && initialJob.status !== 'FAILED') {
            startPolling(initialJob.id, onComplete, onError);
        }
    }, [startPolling]);

    return {
        activeJobs,
        trackJob,
        stopPolling
    };
}
