import type { AuthSession } from '../features/auth/auth.types';

declare global {
    interface Window {
        desktop: {
            platform: string;

            auth: {
                getDeviceId(): Promise<string>;
                getSession(): Promise<AuthSession | null>;
                saveSession(session: AuthSession): Promise<boolean>;
                clearSession(): Promise<boolean>;
            };

            printing: {
                printReceipt(html: string): Promise<{
                    success: boolean;
                    error?: string;
                }>;
            };
        };
    }
}

export {};