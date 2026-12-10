
import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';

import { useAuth } from '@/features/auth/useAuth';
import { ShiftProvider } from '@/features/shifts/shifts.context';
import { TransactionsProvider } from '@/features/transactions/transactions.context';

import AppLayout from '@/layouts/AppLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import ShiftPage from '@/pages/ShiftPage';
import TransactionsPage from '@/pages/TransactionsPage';
import TransactionHistoryPage from '@/pages/TransactionHistoryPage';

function RequireAuth() {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

function GuestOnly() {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

function ProtectedLayout() {
    return (
        <ShiftProvider>
            <TransactionsProvider>
                <AppLayout>
                    <Outlet />
                </AppLayout>
            </TransactionsProvider>
        </ShiftProvider>
    );
}

export default function AppRoutes() {
    const { isAuthenticated } = useAuth();

    return (
        <HashRouter>
            <Routes>
                <Route element={<GuestOnly />}>
                    <Route path="/login" element={<LoginPage />} />
                </Route>

                <Route element={<RequireAuth />}>
                    <Route element={<ProtectedLayout />}>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/shifts" element={<ShiftPage />} />
                        <Route path="/transactions" element={<TransactionsPage />} />
                        <Route
                            path="/transactions/history"
                            element={<TransactionHistoryPage />}
                        />
                    </Route>
                </Route>

                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to={isAuthenticated ? '/dashboard' : '/login'}
                            replace
                        />
                    }
                />
            </Routes>
        </HashRouter>
    );
}
