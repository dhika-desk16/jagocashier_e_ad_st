import { api } from '../../lib/api';
import type {
    ApiResponse,
    LoginCredentials,
    LoginResponse,
    User,
} from './auth.types';


export async function login(
    credentials: LoginCredentials,
    deviceId: string
): Promise<LoginResponse> {
    const response = await api.post<ApiResponse<LoginResponse>>(
        '/auth/login',
        {
            username: credentials.username,
            password: credentials.password,
            deviceId,
        }
    );

    return response.data.data;
}


export async function getProfile(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/auth/profile');

    return response.data.data;
}