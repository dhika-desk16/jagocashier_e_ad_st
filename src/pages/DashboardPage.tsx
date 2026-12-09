import { Button } from '@/components/ui/button';
import { useAuth } from '../features/auth/useAuth';

export default function DashboardPage() {
    const { user, logout } = useAuth();

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 p-8">
            <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 shadow-sm">
                <h1 className="text-2xl font-bold text-slate-900">
                    Dashboard JagoCashier
                </h1>

                <p className="mt-3 text-slate-600">
                    Selamat datang, {user?.username}.
                </p>

                <p className="mt-1 text-sm text-slate-500">
                    Role: {user?.role?.name}
                </p>

                <Button onClick={() => void logout()}>Logout</Button>
            </div>
        </main>
    );
}