
import { useCallback, useEffect, useState } from 'react';

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

import { Button } from '@/components/ui/button';

import { useAuth } from '@/features/auth/useAuth';
import { dashboardService } from '@/features/dashboard/dashboard.service';

import type {
    DashboardSummary,
} from '@/features/dashboard/dashboard.types';

// Format nilai penjualan dalam Rupiah.
function formatCurrency(value: string): string {
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return 'Rp0';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

// Format tanggal periode Dashboard.
function formatDate(date: string): string {
    return new Date(`${date}T00:00:00+07:00`).toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
        },
    );
}

export default function DashboardPage() {
    const { user } = useAuth();

    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Mengambil ringkasan Dashboard dari backend.
    const loadSummary = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await dashboardService.getSummary();

            setSummary(result);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Gagal mengambil data Dashboard.',
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Memuat data ketika halaman pertama kali dibuka.
    useEffect(() => {
        void loadSummary();
    }, [loadSummary]);

    // Menyiapkan data kartu Dashboard.
    const cards = [
        {
            title: 'Total Penjualan',
            value: summary
                ? formatCurrency(summary.metrics.totalSales)
                : '—',
            description: 'Pembayaran berhasil hari ini',
        },
        {
            title: 'Total Transaksi',
            value: summary
                ? summary.metrics.totalTransactions.toLocaleString('id-ID')
                : '—',
            description: 'Transaksi dengan pembayaran berhasil',
        },
        {
            title: 'Jumlah Produk',
            value: summary
                ? summary.metrics.totalProducts.toLocaleString('id-ID')
                : '—',
            description: 'Produk aktif di inventaris toko',
        },
        {
            title: 'Pelanggan',
            value: summary
                ? summary.metrics.totalCustomers.toLocaleString('id-ID')
                : '—',
            description: 'Pelanggan unik hari ini',
        },
    ];

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">
                        Selamat datang, {user?.username}.
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Berikut ringkasan aktivitas toko Anda.
                    </p>

                    {summary && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            Periode: {formatDate(summary.period.date)}
                            {' · '}
                            Zona waktu Asia/Jakarta
                        </p>
                    )}
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void loadSummary()}
                    disabled={isLoading}
                >
                    {isLoading ? 'Memuat...' : 'Muat ulang'}
                </Button>
            </section>

            {error && (
                <div
                    role="alert"
                    className="rounded-md border border-destructive/30 bg-destructive/5 p-4"
                >
                    <p className="text-sm font-medium text-destructive">
                        Gagal memuat Dashboard
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                    </p>

                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => void loadSummary()}
                    >
                        Coba lagi
                    </Button>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <Card key={card.title}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {card.title}
                            </CardTitle>
                        </CardHeader>

                        <CardContent>
                            <p className="text-2xl font-bold">
                                {isLoading && !summary
                                    ? 'Memuat...'
                                    : card.value}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                {card.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
