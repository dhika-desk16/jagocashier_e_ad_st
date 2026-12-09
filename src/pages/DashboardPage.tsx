
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '../features/auth/useAuth';

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <div className="space-y-6">
            <section>
                <h2 className="text-2xl font-bold tracking-tight">
                    Selamat datang, {user?.username}.
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                    Berikut ringkasan aktivitas toko Anda.
                </p>
            </section>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    'Total Penjualan',
                    'Total Transaksi',
                    'Jumlah Produk',
                    'Pelanggan',
                ].map((title) => (
                    <Card key={title}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {title}
                            </CardTitle>
                        </CardHeader>

                        <CardContent>
                            <p className="text-2xl font-bold">—</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Data belum tersedia
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
