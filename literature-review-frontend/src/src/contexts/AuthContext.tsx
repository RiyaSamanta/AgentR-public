// contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { AuthService, type User, type LoginData, type RegisterData } from '../services/auth.service';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (data: LoginData, remember?: boolean) => Promise<void>;
    register: (data: RegisterData) => Promise<string>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
        if (token) {
            try {
                const userData = await AuthService.getProfile();
                setUser(userData);
            } catch (error) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                sessionStorage.removeItem('accessToken');
                sessionStorage.removeItem('refreshToken');
            }
        }
        setIsLoading(false);
    };

    const login = async (data: LoginData, remember: boolean = true) => {
        const response = await AuthService.login(data);
        const storage = remember ? localStorage : sessionStorage;

        storage.setItem('accessToken', response.tokens.accessToken);
        storage.setItem('refreshToken', response.tokens.refreshToken);

        // Clear other storage to avoid conflicts
        const otherStorage = remember ? sessionStorage : localStorage;
        otherStorage.removeItem('accessToken');
        otherStorage.removeItem('refreshToken');

        setUser(response.user);
    };

    const register = async (data: RegisterData): Promise<string> => {
        const response = await AuthService.register(data);
        // Note: Backend does NOT return tokens on registration
        // User must verify email before they can login
        // Return the message to display to the user
        return response.message;
    };

    const logout = async () => {
        try {
            await AuthService.logout();
        } finally {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            sessionStorage.removeItem('accessToken');
            sessionStorage.removeItem('refreshToken');
            setUser(null);
        }
    };

    const refreshUser = async () => {
        const userData = await AuthService.getProfile();
        setUser(userData);
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
