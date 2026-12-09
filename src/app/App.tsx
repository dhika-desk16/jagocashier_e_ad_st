import { AuthProvider } from '../features/auth/auth.context';
import { useAuth } from '../features/auth/useAuth';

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

    return isAuthenticated ? <DashboardPage /> : <LoginPage />;
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}