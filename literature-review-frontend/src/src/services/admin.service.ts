// services/admin.service.ts
import api, { type ApiResponse, handleApiError } from './api';

export interface ModelPricing {
    id: string;
    modelName: string;
    provider: string;
    pricingTier: string;
    inputUsdPricePerMillionTokens: number;
    outputUsdPricePerMillionTokens: number;
    cachedInputUsdPricePerMillionTokens: number;
    isActive: boolean;
    isLatest: boolean;
    effectiveFrom: string;
    effectiveTo: string | null;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    lastUpdatedBy: string | null;
    createdByEmail: string | null;
    lastUpdatedByEmail: string | null;
}

export interface ModelPricingCreateData {
    modelName: string;
    provider: string;
    pricingTier: string;
    inputUsdPricePerMillionTokens: number;
    outputUsdPricePerMillionTokens: number;
    cachedInputUsdPricePerMillionTokens: number;
}

export interface ModelPricingUpdateData {
    modelName?: string;
    provider?: string;
    pricingTier?: string;
    inputUsdPricePerMillionTokens?: number;
    outputUsdPricePerMillionTokens?: number;
    cachedInputUsdPricePerMillionTokens?: number;
}

export interface SystemConfig {
    usdToCreditsMultiplier: number;
    defaultCreditsForNewUsers: number;
}

export interface CreditsMultiplierData {
    multiplier: number;
    description?: string;
}

export interface DefaultCreditsData {
    credits: number;
    description?: string;
}

export interface AdminUser {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    isVerified: boolean;
    aiCreditsBalance: number;
    createdAt: string;
}

export interface BillingParams {
    startDate?: string;
    endDate?: string;
}

export interface WalletHistoryParams {
    limit?: number;
    startDate?: string;
    endDate?: string;
}

export class AdminService {
    // ========== Users ==========

    static async getActiveUsers(): Promise<AdminUser[]> {
        try {
            const response = await api.get<ApiResponse<AdminUser[]>>('/admin/users');
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    // ========== Model Pricing ==========

    static async getModelPricing(): Promise<ModelPricing[]> {
        try {
            const response = await api.get<ApiResponse<ModelPricing[]>>('/admin/model-pricing', {
                params: { isActive: 'true' },
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async createModelPricing(data: ModelPricingCreateData): Promise<ModelPricing> {
        try {
            const response = await api.post<ApiResponse<ModelPricing>>('/admin/model-pricing', data);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async updateModelPricing(id: string, data: ModelPricingUpdateData): Promise<ModelPricing> {
        try {
            const response = await api.patch<ApiResponse<ModelPricing>>(`/admin/model-pricing/${id}`, data);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async deleteModelPricing(id: string): Promise<void> {
        try {
            await api.delete(`/admin/model-pricing/${id}`);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    // ========== System Config ==========

    static async getSystemConfig(): Promise<SystemConfig> {
        try {
            const response = await api.get<ApiResponse<SystemConfig>>('/admin/system-config');
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async updateCreditsMultiplier(data: CreditsMultiplierData): Promise<unknown> {
        try {
            const response = await api.post<ApiResponse<unknown>>('/admin/system-config/credits-multiplier', data);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getCreditsMultiplierHistory(): Promise<unknown[]> {
        try {
            const response = await api.get<ApiResponse<{ current: number; history: unknown[] }>>('/admin/system-config/credits-multiplier/history');
            return response.data.data.history;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async updateDefaultCredits(data: DefaultCreditsData): Promise<unknown> {
        try {
            const response = await api.post<ApiResponse<unknown>>('/admin/system-config/default-credits', data);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getDefaultCreditsHistory(): Promise<unknown[]> {
        try {
            const response = await api.get<ApiResponse<{ current: number; history: unknown[] }>>('/admin/system-config/default-credits/history');
            return response.data.data.history;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    // ========== Credits ==========

    static async rechargeUserCredits(userId: string, amount: number, reason?: string): Promise<unknown> {
        try {
            const response = await api.post<ApiResponse<unknown>>('/admin/credits/recharge', {
                userId,
                amount,
                reason,
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async deductUserCredits(userId: string, amount: number, reason?: string): Promise<unknown> {
        try {
            const response = await api.post<ApiResponse<unknown>>('/admin/credits/deduct', {
                userId,
                amount,
                reason,
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getUserCreditsBalance(userId: string): Promise<unknown> {
        try {
            const response = await api.get<ApiResponse<unknown>>(`/admin/credits/user/${userId}`);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getUserWalletHistory(userId: string): Promise<unknown[]> {
        try {
            const response = await api.get<ApiResponse<unknown[]>>(`/admin/credits/user/${userId}/wallet-transaction-history`);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getGlobalWalletHistory(params?: WalletHistoryParams): Promise<unknown[]> {
        try {
            const response = await api.get<ApiResponse<unknown[]>>('/admin/credits/wallet-transaction-history', {
                params,
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    // ========== LLM Usage (Admin) ==========

    static async getDashboardStats(): Promise<unknown> {
        try {
            const response = await api.get<ApiResponse<unknown>>('/llm-usage/admin/dashboard');
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getAggregatedUsageByUsers(fromMonth: number, fromYear: number, toMonth: number, toYear: number): Promise<unknown[]> {
        try {
            const response = await api.get<ApiResponse<unknown[]>>('/llm-usage/admin/users-aggregate', {
                params: { fromMonth, fromYear, toMonth, toYear },
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getAllUsersBilling(params?: BillingParams): Promise<unknown> {
        try {
            const response = await api.get<ApiResponse<unknown>>('/llm-usage/admin/all-users', {
                params,
            });
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getMonthlyUsageAllUsers(): Promise<MonthlyUsageAllRow[]> {
        try {
            const response = await api.get<ApiResponse<MonthlyUsageAllRow[]>>('/llm-usage/admin/monthly');
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    static async getMonthlyUsageByUser(userId: string): Promise<MonthlyUsageUserRow[]> {
        try {
            const response = await api.get<ApiResponse<MonthlyUsageUserRow[]>>(`/llm-usage/admin/monthly/${userId}`);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }
}

export interface MonthlyUsageAllRow {
    userId: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    month: number;
    year: number;
    totalCostUsd: number;
}

export interface MonthlyUsageUserRow {
    month: number;
    year: number;
    totalCostUsd: number;
}
