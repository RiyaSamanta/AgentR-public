// services/auth.service.ts
import api, { type ApiResponse, handleApiError } from './api';

export interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    name?: string; // Legacy/Mapped support
    isVerified: boolean;
    isAdmin?: boolean;
    aiCreditsBalance?: number;
    createdAt: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    tokens: {
        accessToken: string;
        refreshToken: string;
    };
}

export interface RegisterResponse {
    user: User;
    message: string;
}

export class AuthService {
    /**
     * Register a new user
     * @endpoint POST /v1/auth/register
     */
    static async register(data: RegisterData): Promise<RegisterResponse> {
        try {
            const response = await api.post<ApiResponse<RegisterResponse>>('/auth/register', data);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Login user
     * @endpoint POST /v1/auth/login
     */
    static async login(data: LoginData): Promise<AuthResponse> {
        try {
            const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
            return response.data.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Logout user
     * @endpoint POST /v1/auth/logout
     */
    static async logout(): Promise<void> {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                await api.post('/auth/logout', { refreshToken });
            }
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Get current user profile
     * @endpoint GET /v1/auth/profile
     */
    static async getProfile(): Promise<User> {
        try {
            const response = await api.get<ApiResponse<{ user: User }>>('/auth/profile');
            return response.data.data.user;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Refresh access token
     * @endpoint POST /v1/auth/refresh
     */
    static async refreshToken(refreshToken: string): Promise<AuthResponse['tokens']> {
        try {
            const response = await api.post<ApiResponse<{ tokens: AuthResponse['tokens'] }>>(
                '/auth/refresh',
                { refreshToken }
            );
            return response.data.data.tokens;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Request password reset
     * @endpoint POST /v1/auth/forgot-password
     */
    static async forgotPassword(email: string): Promise<void> {
        try {
            await api.post('/auth/forgot-password', { email });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Reset password with token
     * @endpoint POST /v1/auth/reset-password
     */
    static async resetPassword(token: string, newPassword: string): Promise<void> {
        try {
            await api.post('/auth/reset-password', { token, newPassword });
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Verify email with token
     * @endpoint GET /v1/auth/verify-email
     */
    static async verifyEmail(token: string): Promise<void> {
        try {
            await api.get(`/auth/verify-email?token=${token}`);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }

    /**
     * Change password (logged in)
     * @endpoint POST /v1/auth/change-password
     */
    static async changePassword(data: any): Promise<void> {
        try {
            await api.post('/auth/change-password', data);
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    }
}
