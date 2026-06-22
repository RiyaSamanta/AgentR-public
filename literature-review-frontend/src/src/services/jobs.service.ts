// services/jobs.service.ts
import api, { type ApiResponse, handleApiError } from './api';

export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'FAILED_NO_CREDITS' | 'DELAYED' | 'WAITING' | 'ACTIVE';
export type JobType = 'PAPER_ANALYSIS' | 'PROJECT_GENERATION' | 'PROJECT_INIT_INTENT';

export interface Job {
    id: string;
    userId: string;
    projectId?: string;
    paperId?: string | null;
    jobType: JobType | string;
    bullJobId?: string | null;
    status: JobStatus;
    failureReason?: string;
    attempts: number;
    createdAt: string;
    updatedAt: string;
    // For compatibility with older types if needed, though simpler to align with new response
    error?: string;
    result?: any;
}

export interface JobsResponse {
    jobs: Job[];
    pagination: {
        total: number;
        limit: number;
        offset: number;
        hasMore: boolean;
    };
}

export interface GetJobsParams {
    status?: JobStatus;
    limit?: number;
    offset?: number;
}

export class JobsService {
    /**
     * Get all jobs with optional filtering and pagination
     * @endpoint GET /v1/jobs
     */
    static async getJobs(params?: GetJobsParams): Promise<JobsResponse> {
        try {
            const response = await api.get<ApiResponse<JobsResponse>>('/jobs', { params });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Resume/retry a single failed job
     * @endpoint POST /v1/jobs/:jobId/resume
     */
    static async resumeJob(jobId: string): Promise<{ message: string }> {
        try {
            const response = await api.post<ApiResponse<{ message: string }>>(`/jobs/${jobId}/resume`);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Resume all failed jobs
     * @endpoint POST /v1/jobs/resume-all
     */
    static async resumeAllJobs(): Promise<{ success: boolean; message: string; count: number }> {
        try {
            const response = await api.post<ApiResponse<any>>('/jobs/resume-all');
            return {
                success: true,
                message: response.data.message || 'All failed jobs resumed',
                count: response.data.data?.resumedCount || 0
            };
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Get status of a specific job
     * @endpoint GET /v1/jobs/:id
     */
    static async getJob(id: string): Promise<Job> {
        try {
            const response = await api.get<ApiResponse<Job>>(`/jobs/${id}`);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Get all jobs for a project
     * @endpoint GET /v1/jobs/project/:projectId
     */
    static async getProjectJobs(projectId: string): Promise<Job[]> {
        try {
            const response = await api.get<ApiResponse<Job[]>>(`/jobs/project/${projectId}`);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }
}
