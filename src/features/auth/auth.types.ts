
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export type PermissionMap = Record<string, Record<string, boolean>>;

export interface UserRole {
    id: number;
    name: string;
    description?: string | null;
    permissions: PermissionMap;
}

export interface UserStore {
    id: number;
    code: string;
    name: string;
    address?: string | null;
    city?: string | null;
    phone?: string | null;
    email?: string | null;
    isActive: boolean;
}

export interface User {
    id: number;
    username: string;
    fullName: string;
    email?: string | null;
    phone?: string | null;
    roleId: number;
    storeId: number;
    isActive: boolean;
    role: UserRole;
    store: UserStore;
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
