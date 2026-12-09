import axios from 'axios';
import type {
    ApiResponse,
    AuthSession,
    RefreshResponse,
} from '../features/auth/auth.types';

export const api = axios.create({
    baseURL: (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_API_BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(async (config) => {
    const session = await window.desktop.auth.getSession();

    if (session?.accessToken) {
        config.headers.Authorization = `Bearer ${session.accessToken}`;
    }

    return config;
});

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes('/auth/login') ||
            originalRequest.url?.includes('/auth/refresh')
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                refreshPromise = (async () => {
                    const session = await window.desktop.auth.getSession();

                    if (!session?.refreshToken) {
                        throw new Error('Refresh token tidak tersedia.');
                    }

                    const deviceId = await window.desktop.auth.getDeviceId();

                    const response = await axios.post<
                        ApiResponse<RefreshResponse>
                    >(
                        `${api.defaults.baseURL}/auth/refresh`,
                        {
                            refreshToken: session.refreshToken,
                        },
                        {
                            headers: {
                                'x-device-id': deviceId,
                            },
                            timeout: 15000,
                        }
                    );

                    const tokens = response.data.data;

                    const updatedSession: AuthSession = {
                        ...session,
                        accessToken: tokens.access_token,
                        refreshToken: tokens.refresh_token,
                    };

                    await window.desktop.auth.saveSession(updatedSession);

                    return updatedSession.accessToken;
                })().finally(() => {
                    refreshPromise = null;
                });
            }

            const accessToken = await refreshPromise;

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            await window.desktop.auth.clearSession();

            window.dispatchEvent(new Event('auth:session-expired'));

            return Promise.reject(refreshError);
        }
    }
);