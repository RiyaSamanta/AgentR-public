import api, { type ApiResponse } from './api';

export interface ProjectUsage {
    projectId: string;
    projectName: string;
    isDeleted: boolean;
    totalCostCredits: number;
}

export interface PaperUsage {
    paperId: string;
    paperTitle: string;
    projectId: string;
    isDeleted: boolean;
    totalCostCredits: number;
}

export interface ProjectSubtaskUsage {
    projectId: string;
    projectName: string;
    isDeleted: boolean;
    stages: { stage: string; totalCostCredits: number }[];
    totalCostCredits: number;
}

export interface MyUsageCreditsResponse {
    totalUsedCredits: number;
    projectUsedCredits: ProjectUsage[];
    projectSubtaskUsedCredits: ProjectSubtaskUsage[];
    paperUsedCredits: PaperUsage[];
}

export interface WalletTransaction {
    id: string;
    transactionType: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string;
    description: string;
    adminId: string | null;
    createdAt: string;
}

export const LlmUsageService = {
    getMyUsageCredits: async (): Promise<MyUsageCreditsResponse> => {
        const response = await api.get<ApiResponse<MyUsageCreditsResponse>>('/llm-usage/my-usage-credits');
        return response.data.data;
    },

    getWalletTransactionHistory: async (): Promise<WalletTransaction[]> => {
        const response = await api.get<ApiResponse<WalletTransaction[]>>('/llm-usage/wallet-transaction-history');
        return response.data.data;
    }
};
