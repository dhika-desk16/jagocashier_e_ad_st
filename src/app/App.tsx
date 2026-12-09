
import { AuthProvider } from '../features/auth/auth.context';
import { useAuth } from '../features/auth/useAuth';

import { TooltipProvider } from '@/components/ui/tooltip';

import AppLayout from '../layouts/AppLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';

function AppContent() {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center">
                <p className="text-slate-500">Memeriksa sesi...</p>
            </main>
        );
    }

    if (!isAuthenticated) {
        return <LoginPage />;
    }

    return (
        <AppLayout>
            <DashboardPage />
        </AppLayout>
    );
}

export default function App() {
    return (
        <TooltipProvider>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </TooltipProvider>
    );
}
