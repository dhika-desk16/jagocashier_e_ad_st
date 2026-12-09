
import type { ReactNode } from 'react';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useAuth } from '@/features/auth/useAuth';

import AppSidebar from './components/AppSidebar';
import AppTopbar from './components/AppTopbar';

interface AppLayoutProps {
    children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { user, logout } = useAuth();

    return (
        <SidebarProvider defaultOpen={true}>
            <AppSidebar />

            <SidebarInset>
                <AppTopbar
                    username={user?.username ?? 'Pengguna'}
                    role={user?.role?.name ?? 'User'}
                    onLogout={() => void logout()}
                />

                <div className="min-w-0 flex-1 overflow-auto bg-slate-50 p-6">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
