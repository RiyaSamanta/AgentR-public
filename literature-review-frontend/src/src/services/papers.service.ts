// services/papers.service.ts
import api, { type ApiResponse, handleApiError } from './api';

export interface Paper {
    id: string;
    projectId: string;
    title: string;
    authors: string;
    year: string;
    abstract: string;
    url: string;
    doi?: string;
    source: 'file' | 'search' | 'manual';
    status: string; // Raw API status
    citationCount?: number;
    pdfUrl?: string;
    createdAt: string;
    updatedAt?: string;

    // Project information (populated from backend)
    project?: {
        id: string;
        name: string;
    };


    // LLM Processing Fields
    processingStatus?: string; // NEW: Replaces isProcessedByLlm
    isProcessedByLlm?: boolean; // Deprecated, kept for compat
    semanticSimilarity?: number;
    similarityModelName?: string;

    // Overlap Scores
    problemOverlap?: string;
    methodOverlap?: string;
    domainOverlap?: string;
    constraintOverlap?: string;

    // C1 (Competitor) Analysis
    c1Score?: number;
    c1Justification?: string;
    c1Strengths?: string;
    c1Weaknesses?: string;

    // C2 (Supporting) Analysis
    c2Score?: number;
    c2Justification?: string;
    c2ContributionType?: string;
    c2RelevanceAreas?: string;
    c2Strengths?: string;
    c2Weaknesses?: string;

    // Research Analysis
    researchGaps?: string;
    userNovelty?: string;
    candidateAdvantage?: string;

    // Model Usage
    modelUsed?: string;
    inputTokensUsed?: number;
    outputTokensUsed?: number;
    processedAt?: string;
}

export interface UploadPapersResponse {
    papers: Paper[];
    uploadJobIds: string[];
}

export class PapersService {

    // Pass raw status through
    private static mapStatus(processingStatus: string): string {
        return processingStatus || 'NOT_INITIATED';
    }

    /**
     * Get all papers for a project
     * @endpoint GET /v1/papers/project/:projectId
     */
    static async getProjectPapers(projectId: string): Promise<Paper[]> {
        try {
            const response = await api.get<ApiResponse<{ papers: any[] }>>(`user-projects/${projectId}/papers`);
            return response.data.data.papers.map((p: any) => ({
                id: p.id,
                projectId: p.projectId,
                title: p.paperTitle || 'Untitled Paper', // Map paperTitle to title
                authors: p.authors || 'Unknown',
                year: p.year ? String(p.year) : 'N/A',
                abstract: p.paperAbstract || '',
                url: p.paperDownloadLink || '',
                doi: p.doi,
                source: 'manual', // Default, or derive if backend sends it
                status: PapersService.mapStatus(p.processingStatus || 'NOT_INITIATED'),
                citationCount: p.citationCount,
                pdfUrl: p.paperDownloadLink,
                createdAt: p.createdAt,
                // Map new status to old boolean for compat
                isProcessedByLlm: p.processingStatus === 'EVALUATED',
                processingStatus: p.processingStatus,
                c1Score: p.c1Score,
                c2Score: p.c2Score,
                semanticSimilarity: p.semanticSimilarity,
                problemOverlap: p.problemOverlap,
                methodOverlap: p.methodOverlap,
                domainOverlap: p.domainOverlap,
                constraintOverlap: p.constraintOverlap
            }));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Get a single paper by ID
     * @endpoint GET /v1/papers/:paperId
     */
    static async getPaperById(paperId: string): Promise<Paper> {
        try {
            const response = await api.get<ApiResponse<{ paper: any }>>(`papers/${paperId}`);
            const p = response.data.data.paper;
            return {
                id: p.id,
                projectId: p.projectId,
                title: p.paperTitle || 'Untitled Paper',
                authors: p.authors || 'Unknown',
                year: p.year ? String(p.year) : 'N/A',
                abstract: p.paperAbstract || '',
                url: p.paperDownloadLink || '',
                doi: p.doi,
                source: 'manual',
                status: PapersService.mapStatus(p.processingStatus || 'NOT_INITIATED'),
                citationCount: p.citationCount,
                pdfUrl: p.paperDownloadLink,
                createdAt: p.createdAt,
                updatedAt: p.updatedAt,
                isProcessedByLlm: p.processingStatus === 'EVALUATED',
                processingStatus: p.processingStatus,
                semanticSimilarity: p.semanticSimilarity,
                similarityModelName: p.similarityModelName,
                problemOverlap: p.problemOverlap,
                methodOverlap: p.methodOverlap,
                domainOverlap: p.domainOverlap,
                constraintOverlap: p.constraintOverlap,
                c1Score: p.c1Score,
                c1Justification: p.c1Justification,
                c1Strengths: p.c1Strengths,
                c1Weaknesses: p.c1Weaknesses,
                c2Score: p.c2Score,
                c2Justification: p.c2Justification,
                c2ContributionType: p.c2ContributionType,
                c2RelevanceAreas: p.c2RelevanceAreas,
                c2Strengths: p.c2Strengths,
                c2Weaknesses: p.c2Weaknesses,
                researchGaps: p.researchGaps,
                userNovelty: p.userNovelty,
                candidateAdvantage: p.candidateAdvantage,
                modelUsed: p.modelUsed,
                inputTokensUsed: p.inputTokensUsed,
                outputTokensUsed: p.outputTokensUsed,
                processedAt: p.processedAt,
            };
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Delete a paper
     * @endpoint DELETE /v1/papers/:id
     */
    static async deletePaper(paperId: string): Promise<void> {
        try {
            await api.delete(`papers/${paperId}`);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Reprocess a paper (e.g. if failed)
     * @endpoint POST /v1/papers/:id/reprocess
     */
    static async reprocessPaper(paperId: string): Promise<void> {
        try {
            await api.post(`papers/${paperId}/reprocess`);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Manually create a paper
     * @endpoint POST /v1/user-projects/:projectId/papers
     */
    static async createPaper(projectId: string, data: { paperTitle: string, paperAbstract: string, paperDownloadLink: string }): Promise<{ paper: Paper, message?: string }> {
        try {
            const response = await api.post<ApiResponse<{ paper: Paper }>>(`user-projects/${projectId}/papers`, data);
            return {
                paper: response.data.data.paper as unknown as Paper,
                message: response.data.message
            };
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Upload PDF papers
     * @endpoint POST /v1/papers/bulk-upload
     */
    static async uploadPapers(projectId: string, files: File[]): Promise<UploadPapersResponse> {
        try {
            const formData = new FormData();
            formData.append('projectId', projectId);
            files.forEach(file => {
                formData.append('files', file);
            });

            const response = await api.post<ApiResponse<UploadPapersResponse>>(
                'papers/bulk-upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Search for papers online (Candidate Papers)
     * @endpoint GET /v1/candidate-papers/search
     */
    static async searchPapers(projectId: string, query: string, limit = 5): Promise<any[]> {
        try {
            const response = await api.get<ApiResponse<{ candidates: any[] }>>('candidate-papers/search', {
                params: { projectId, query, limit }
            });
            return response.data.data.candidates;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Add papers from search results
     * @endpoint POST /v1/candidate-papers/process-selection
     */
    static async addSearchPapers(projectId: string, papers: any[]): Promise<any> {
        try {
            const response = await api.post('candidate-papers/process-selection', {
                projectId,
                selectedCandidates: papers
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }
    /**
     * Bulk upload papers via CSV
     * @endpoint POST /v1/user-projects/:projectId/papers/bulk-upload
     */
    static async bulkUploadCsv(projectId: string, file: File): Promise<{ message: string; processedCount: number; failedCount: number }> {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await api.post<ApiResponse<{ processedCount: number; failedCount: number; message: string }>>(
                `user-projects/${projectId}/papers/bulk-upload`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            return {
                message: response.data.data.message,
                processedCount: response.data.data.processedCount,
                failedCount: response.data.data.failedCount
            };
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Download bulk upload template
     * @endpoint GET /v1/user-projects/papers/bulk-upload-template
     */
    static async downloadTemplate(): Promise<Blob> {
        try {
            const response = await api.get('user-projects/papers/bulk-upload-template', {
                responseType: 'blob',
            });
            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }
}
