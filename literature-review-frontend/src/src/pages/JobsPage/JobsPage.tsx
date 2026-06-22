import React, { useEffect, useState, useCallback } from 'react';
import { JobsService, type Job, type JobStatus } from '../../services/jobs.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { RefreshCw, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import styles from './JobsPage.module.css';

export const JobsPage: React.FC = () => {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<JobStatus | 'ALL'>('PENDING');
    const [pagination, setPagination] = useState({
        total: 0,
        limit: 50,
        offset: 0,
        hasMore: false
    });

    const fetchJobs = useCallback(async (reset = false) => {
        try {
            setIsLoading(true);
            const params = {
                status: filterStatus !== 'ALL' ? filterStatus : undefined,
                limit: pagination.limit,
                offset: reset ? 0 : pagination.offset
            };
            const response = await JobsService.getJobs(params);
            setJobs(response.jobs);
            setPagination(response.pagination);
        } catch (error) {
            console.error('Failed to fetch jobs', error);
        } finally {
            setIsLoading(false);
        }
    }, [filterStatus, pagination.limit, pagination.offset]);

    useEffect(() => {
        fetchJobs(true);
    }, [filterStatus]); // Re-fetch when filter changes

    const handlePageChange = (newOffset: number) => {
        setPagination(prev => ({ ...prev, offset: newOffset }));
    };

    // Add offset to dependency of fetchJobs
    useEffect(() => {
        if (pagination.offset > 0) {
            fetchJobs();
        }
    }, [pagination.offset]);

    const [retryingJobId, setRetryingJobId] = useState<string | null>(null);

    const handleRetry = async (jobId: string) => {
        try {
            setRetryingJobId(jobId);
            await JobsService.resumeJob(jobId);
            // Refresh job list to show updated status
            await fetchJobs();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to retry job';
            alert(errorMessage); // TODO: Replace with toast notification
        } finally {
            setRetryingJobId(null);
        }
    };


    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'COMPLETED': return <CheckCircle size={16} />;
            case 'FAILED': return <AlertCircle size={16} />;
            case 'FAILED_NO_CREDITS': return <AlertCircle size={16} />;
            case 'PROCESSING': return <RefreshCw size={16} className="animate-spin" />;
            default: return <Clock size={16} />;
        }
    };

    const STATUS_DESCRIPTIONS: Record<string, string> = {
        'PENDING': 'Job is queued and waiting to pick up.',
        'PROCESSING': 'Job is currently running.',
        'COMPLETED': 'Job finished successfully.',
        'FAILED': 'Job failed due to a technical error.',
        'FAILED_NO_CREDITS': 'Job failed specifically because the user ran out of credits.'
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div className={styles.title}>
                    <h1>Background Jobs</h1>
                    <p className={styles.subtitle}>Monitor and manage background processing tasks</p>
                </div>
            </div>

            <div className={styles.controls}>
                <div className={styles.filters}>
                    {(['FAILED', 'FAILED_NO_CREDITS', 'PENDING'] as const).map(status => (
                        <button
                            key={status}
                            className={`${styles.filterBtn} ${filterStatus === status ? styles.active : ''}`}
                            onClick={() => {
                                setFilterStatus(status as any);
                                setPagination(prev => ({ ...prev, offset: 0 }));
                            }}
                        >
                            {status}
                        </button>
                    ))}
                </div>
                <Button
                    variant="outline"
                    onClick={() => fetchJobs()}
                    leftIcon={<RefreshCw size={16} />}
                >
                    Refresh
                </Button>
            </div>

            {isLoading && jobs.length === 0 ? (
                <div className={styles.loading}>
                    <Spinner size="lg" />
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Job ID</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.length > 0 ? jobs.map(job => (
                                <tr key={job.id}>
                                    <td>
                                        <span className={styles.jobId}>{job.id.substring(0, 8)}...</span>
                                    </td>
                                    <td>{job.jobType}</td>
                                    <td>
                                        <span
                                            className={`${styles.statusBadge} ${styles[`status_${job.status === 'FAILED_NO_CREDITS' ? 'FAILED' : job.status}`]}`}
                                            title={STATUS_DESCRIPTIONS[job.status] || job.status}
                                        >
                                            <span style={{ marginRight: 6, display: 'flex' }}>
                                                {getStatusIcon(job.status)}
                                            </span>
                                            {job.status}
                                        </span>
                                    </td>
                                    <td>{formatDate(job.createdAt)}</td>
                                    <td>
                                        {(job.status === 'FAILED' || job.status === 'FAILED_NO_CREDITS') && (
                                            <Button
                                                variant="primary"
                                                size="sm"
                                                onClick={() => handleRetry(job.id)}
                                                disabled={retryingJobId === job.id}
                                                leftIcon={<RefreshCw size={14} className={retryingJobId === job.id ? 'animate-spin' : ''} />}
                                            >
                                                {retryingJobId === job.id ? 'Retrying...' : 'Retry'}
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5}>
                                        <div className={styles.emptyState}>
                                            No jobs found
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {pagination.total > pagination.limit && (
                <div className={styles.pagination}>
                    <Button
                        variant="outline"
                        disabled={pagination.offset === 0}
                        onClick={() => handlePageChange(Math.max(0, pagination.offset - pagination.limit))}
                    >
                        Previous
                    </Button>
                    <span className={styles.pageInfo}>
                        {pagination.offset + 1} - {Math.min(pagination.offset + pagination.limit, pagination.total)} of {pagination.total}
                    </span>
                    <Button
                        variant="outline"
                        disabled={!pagination.hasMore && (pagination.offset + pagination.limit >= pagination.total)}
                        onClick={() => handlePageChange(pagination.offset + pagination.limit)}
                    >
                        Next
                    </Button>
                </div>
            )}
        </div>
    );
};
