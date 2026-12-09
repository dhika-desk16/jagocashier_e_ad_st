import { AuthProvider } from '@/features/auth/auth.context';
import { useAuth } from '@/features/auth/useAuth';

import { TooltipProvider } from '@/components/ui/tooltip';
import AppRoutes from '@/app/routes';

function AppContent() {
    const { isLoading } = useAuth();

    if (isLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center">
                <p className="text-slate-500">Memeriksa sesi...</p>
            </main>
        );
    }

    return <AppRoutes />;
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
