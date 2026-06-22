import api, { type ApiResponse } from './api';

export interface CreditBalance {
    balance: number;
}

export const CreditsService = {
    getMyBalance: async (): Promise<CreditBalance> => {
        const response = await api.get<ApiResponse<CreditBalance>>('/credits/my-balance');
        return response.data.data;
    }
};
