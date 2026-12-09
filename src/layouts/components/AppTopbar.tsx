import { LogOut } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

const pageMetadata: Record<string, { title: string; description: string }> = {
    '/dashboard': {
        title: 'Dashboard',
        description: 'Ringkasan aktivitas toko',
    },
    '/transactions': {
        title: 'Transaksi',
        description: 'Kelola transaksi penjualan',
    },
    '/products': {
        title: 'Produk',
        description: 'Kelola katalog dan informasi produk',
    },
    '/customers': {
        title: 'Pelanggan',
        description: 'Kelola data pelanggan',
    },
    '/reports': {
        title: 'Laporan',
        description: 'Lihat laporan dan analisis bisnis',
    },
};

interface AppTopbarProps {
    username: string;
    role: string;
    onLogout: () => void;
}

export default function AppTopbar({
    username,
    role,
    onLogout,
}: AppTopbarProps) {
    const location = useLocation();

    const currentPage = pageMetadata[location.pathname] ?? {
        title: 'JagoCashier',
        description: 'Point of Sale Management',
    };

    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4">
            <div className="flex items-center gap-3">
                <SidebarTrigger />

                <Separator orientation="vertical" className="h-6" />

                <div className="min-w-0">
                    <h1 className="text-sm font-semibold">
                        {currentPage.title}
                    </h1>

                    <p className="text-xs text-muted-foreground">
                        {currentPage.description}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium">{username}</p>
                    <p className="text-xs text-muted-foreground">{role}</p>
                </div>

                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onLogout}
                    title="Logout"
                    aria-label="Logout"
                >
                    <LogOut className="size-4" />
                </Button>
            </div>
        </header>
    );
}
