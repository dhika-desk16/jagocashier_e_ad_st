import {
    createContext,
    useCallback,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import type {
    AuthContextValue,
    AuthSession,
    LoginCredentials,
    User,
} from './auth.types';

import * as authService from './auth.service';

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);


    const restoreSession = useCallback(async () => {
        try {
            const session = await window.desktop.auth.getSession();

            if (!session) {
                return;
            }


            const profile = await authService.getProfile();

            setUser(profile);


            const updatedSession: AuthSession = {
                ...session,
                user: profile,
            };

            await window.desktop.auth.saveSession(updatedSession);
        } catch {
            await window.desktop.auth.clearSession();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void restoreSession();

        const handleExpired = () => {
            setUser(null);
        };

        window.addEventListener('auth:session-expired', handleExpired);

        return () => {
            window.removeEventListener('auth:session-expired', handleExpired);
        };
    }, [restoreSession]);


    const handleLogin = async (credentials: LoginCredentials) => {
        const deviceId = await window.desktop.auth.getDeviceId();

        const response = await authService.login(credentials, deviceId);

        const session: AuthSession = {
            accessToken: response.access_token,
            refreshToken: response.refresh_token,
            user: response.user,
        };

        await window.desktop.auth.saveSession(session);

        try {
            const profile = await authService.getProfile();

            const updatedSession: AuthSession = {
                ...session,
                user: profile,
            };

            await window.desktop.auth.saveSession(updatedSession);
            setUser(profile);
        } catch (error) {
            await window.desktop.auth.clearSession();
            setUser(null);
            throw error;
        }
    };


    const handleLogout = async () => {
        await window.desktop.auth.clearSession();
        setUser(null);
    };

    const value: AuthContextValue = {
        user,
        isAuthenticated: user !== null,
        isLoading,
        login: handleLogin,
        logout: handleLogout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}