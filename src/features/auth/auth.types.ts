export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface User {
    id: number;
    username: string;
    role: {
        id: number;
        name: string;
        permissions: string[];
    };

    [key: string]: unknown;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    user: User;
}

export interface RefreshResponse {
    access_token: string;
    refresh_token: string;
}

export interface AuthSession {
    accessToken: string;
    refreshToken: string;
    user: User;
}

export interface AuthContextValue {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
}