
import { useEffect, useRef, useState } from 'react';

import {
    AlertCircle,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    Eye,
    RefreshCw,
    Search,
    ShoppingCart,
} from 'lucide-react';

import { formatCurrency, decimalToNumber } from '@/lib/decimal';

import { transactionsService } from '@/features/transactions/transactions.service';

import type {
    TransactionHistoryItem,
    TransactionPagination,
    TransactionStatus,
    TransactionDetail,
} from '@/features/transactions/transactions.types';

// Jumlah transaksi yang ditampilkan setiap halaman.
const PAGE_SIZE = 10;

// Format tanggal transaksi untuk tampilan Indonesia.
function formatDate(value: string): string {
    const normalizedValue = value.replace(' ', 'T');
    const date = new Date(normalizedValue);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

// Mengubah kode status menjadi label yang mudah dibaca.
function getStatusLabel(status: string): string {
    switch (status) {
        case 'PAID':
            return 'Lunas';
        case 'PARTIAL':
            return 'Dibayar Sebagian';
        case 'PENDING':
            return 'Menunggu';
        case 'CANCELLED':
            return 'Dibatalkan';
        default:
            return status;
    }
}

// Menentukan warna badge berdasarkan status transaksi.
function getStatusClass(status: string): string {
    switch (status) {
        case 'PAID':
            return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
        case 'PARTIAL':
            return 'bg-amber-50 text-amber-700 ring-amber-600/20';
        case 'PENDING':
            return 'bg-blue-50 text-blue-700 ring-blue-600/20';
        case 'CANCELLED':
            return 'bg-gray-100 text-gray-600 ring-gray-500/20';
        default:
            return 'bg-gray-100 text-gray-600 ring-gray-500/20';
    }
}

export default function TransactionHistoryPage() {
    // Menyimpan daftar transaksi dari backend.
    const [transactions, setTransactions] = useState<TransactionHistoryItem[]>([]);

    // Menyimpan input pencarian pengguna.
    const [search, setSearch] = useState('');

    // Menyimpan kata kunci pencarian setelah debounce.
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Menyimpan filter status transaksi.
    const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');

    // Menyimpan halaman aktif.
    const [currentPage, setCurrentPage] = useState(1);

    // Menyimpan status loading daftar transaksi.
    const [isLoading, setIsLoading] = useState(true);

    // Menyimpan pesan error daftar transaksi.
    const [error, setError] = useState<string | null>(null);

    // Memicu pengambilan ulang daftar transaksi.
    const [refreshKey, setRefreshKey] = useState(0);

    // Menyimpan metadata pagination dari backend.
    const [pagination, setPagination] = useState<TransactionPagination>({
        total: 0,
        page: 1,
        limit: PAGE_SIZE,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
    });

    // Menyimpan transaksi yang sedang dibuka detailnya.
    const [selectedTransaction, setSelectedTransaction] =
        useState<TransactionHistoryItem | null>(null);

    // Menyimpan detail transaksi dari endpoint detail.
    const [transactionDetail, setTransactionDetail] =
        useState<TransactionDetail | null>(null);

    // Mengontrol loading detail transaksi.
    const [isDetailLoading, setIsDetailLoading] = useState(false);

    // Menyimpan error pengambilan detail transaksi.
    const [detailError, setDetailError] = useState<string | null>(null);

    // Mengidentifikasi permintaan detail terbaru.
    const detailRequestId = useRef(0);

    // Debounce pencarian agar request tidak dikirim pada setiap ketikan.
    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 400);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [search]);

    // Mengambil daftar transaksi menggunakan pagination backend.
    useEffect(() => {
        let isMounted = true;

        async function loadHistory() {
            try {
                setIsLoading(true);
                setError(null);

                const result = await transactionsService.getTransactions({
                    page: currentPage,
                    limit: PAGE_SIZE,
                    search: debouncedSearch || undefined,
                    status:
                        statusFilter === 'ALL'
                            ? undefined
                            : statusFilter,
                });

                if (!isMounted) {
                    return;
                }

                setTransactions(result.data);
                setPagination(result.meta);
            } catch (err: unknown) {
                if (!isMounted) {
                    return;
                }

                console.error('Failed to load transaction history:', err);

                setError(
                    'Riwayat transaksi gagal dimuat. Periksa koneksi dan coba kembali.',
                );
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        loadHistory();

        return () => {
            isMounted = false;
        };
    }, [currentPage, debouncedSearch, statusFilter, refreshKey]);

    // Menangani perubahan kata kunci pencarian.
    function handleSearchChange(value: string) {
        setSearch(value);
        setCurrentPage(1);
    }

    // Menangani perubahan filter status.
    function handleStatusChange(value: string) {
        setStatusFilter(
            value === 'ALL' ? 'ALL' : value as TransactionStatus,
        );
        setCurrentPage(1);
    }

    // Memuat ulang daftar transaksi.
    function handleRefresh() {
        setRefreshKey((previous) => previous + 1);
    }

    // Mengambil detail transaksi ketika tombol Detail ditekan.
    async function handleOpenDetail(transaction: TransactionHistoryItem) {
        const requestId = ++detailRequestId.current;

        setSelectedTransaction(transaction);
        setTransactionDetail(null);
        setDetailError(null);
        setIsDetailLoading(true);

        try {
            const result = await transactionsService.getTransactionById(
                transaction.id,
            );

            if (requestId !== detailRequestId.current) {
                return;
            }

            setTransactionDetail(result);
        } catch (err: unknown) {
            if (requestId !== detailRequestId.current) {
                return;
            }

            console.error('Failed to load transaction detail:', err);

            setDetailError(
                'Detail transaksi gagal dimuat. Silakan coba kembali.',
            );
        } finally {
            if (requestId === detailRequestId.current) {
                setIsDetailLoading(false);
            }
        }
    }

    // Menutup dialog detail dan mengabaikan respons permintaan sebelumnya.
    function handleCloseDetail() {
        detailRequestId.current += 1;

        setSelectedTransaction(null);
        setTransactionDetail(null);
        setDetailError(null);
        setIsDetailLoading(false);
    }

    return (
        <div className="space-y-6">
            {/* Header halaman */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Riwayat Transaksi
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Daftar transaksi yang tercatat pada sistem kasir.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isLoading}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        className={`size-4 ${isLoading ? 'animate-spin' : ''}`}
                    />
                    Refresh
                </button>
            </div>

            {/* Ringkasan dan kontrol pencarian */}
            <div className="rounded-xl border border-border bg-card p-4">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                handleSearchChange(event.target.value)
                            }
                            placeholder="Cari kode transaksi, pelanggan, atau kasir..."
                            className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            handleStatusChange(event.target.value)
                        }
                        className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                        <option value="ALL">Semua Status</option>
                        <option value="PAID">Lunas</option>
                        <option value="PARTIAL">Dibayar Sebagian</option>
                        <option value="PENDING">Menunggu</option>
                        <option value="CANCELLED">Dibatalkan</option>
                    </select>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ShoppingCart className="size-4" />

                    <span>
                        {pagination.total} transaksi ditemukan
                    </span>
                </div>
            </div>

            {/* Error state */}
            {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 size-5 shrink-0" />

                    <div className="flex-1">
                        <p className="font-medium">{error}</p>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            className="mt-2 font-semibold underline underline-offset-2"
                        >
                            Coba lagi
                        </button>
                    </div>
                </div>
            )}

            {/* Tabel transaksi */}
            <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-sm">
                        <thead className="border-b border-border bg-muted/50">
                            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                <th className="px-5 py-4">Transaksi</th>
                                <th className="px-5 py-4">Tanggal</th>
                                <th className="px-5 py-4">Pelanggan</th>
                                <th className="px-5 py-4">Pembayaran</th>
                                <th className="px-5 py-4 text-right">Total</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-center">Aksi</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-border">
                            {isLoading ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-16 text-center text-muted-foreground"
                                    >
                                        <RefreshCw className="mx-auto mb-3 size-5 animate-spin" />
                                        Memuat riwayat transaksi...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-12 text-center text-muted-foreground"
                                    >
                                        Data transaksi belum dapat ditampilkan.
                                    </td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-16 text-center"
                                    >
                                        <ShoppingCart className="mx-auto mb-3 size-8 text-muted-foreground/50" />

                                        <p className="font-medium">
                                            Tidak ada transaksi ditemukan
                                        </p>

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Coba ubah kata kunci atau filter status.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((transaction) => {
                                    const customerName =
                                        transaction.customer?.fullName ??
                                        'Pelanggan umum';

                                    const paymentCount =
                                        transaction._count.payments;

                                    return (
                                        <tr
                                            key={transaction.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold">
                                                    {transaction.code}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Shift #{transaction.shift.id}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <CalendarDays className="size-4 shrink-0" />

                                                    <span>
                                                        {formatDate(
                                                            transaction.transactionDate,
                                                        )}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-medium">
                                                    {customerName}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                {paymentCount > 0 ? (
                                                    <div className="flex items-center gap-2">
                                                        <CreditCard className="size-4 shrink-0 text-muted-foreground" />

                                                        <span>
                                                            {paymentCount} pembayaran
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        Belum ada pembayaran
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-right font-semibold tabular-nums">
                                                {formatCurrency(
                                                    decimalToNumber(
                                                        transaction.totalAmount,
                                                    ),
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusClass(transaction.status)}`}
                                                >
                                                    {getStatusLabel(transaction.status)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleOpenDetail(transaction)
                                                    }
                                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold transition-colors hover:bg-muted"
                                                >
                                                    <Eye className="size-4" />
                                                    Detail
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination dari metadata backend */}
                {!isLoading && !error && pagination.total > 0 && (
                    <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-muted-foreground">
                            Menampilkan{' '}
                            {(pagination.page - 1) * pagination.limit + 1}
                            {' - '}
                            {Math.min(
                                pagination.page * pagination.limit,
                                pagination.total,
                            )}
                            {' dari '}
                            {pagination.total} transaksi
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setCurrentPage((previous) => previous - 1)
                                }
                                disabled={!pagination.hasPrev}
                                className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Halaman sebelumnya"
                            >
                                <ChevronLeft className="size-4" />
                            </button>

                            <span className="min-w-20 text-center text-sm tabular-nums">
                                {pagination.page} / {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setCurrentPage((previous) => previous + 1)
                                }
                                disabled={!pagination.hasNext}
                                className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Halaman berikutnya"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Dialog detail transaksi */}
            {selectedTransaction && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                            handleCloseDetail();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="transaction-detail-title"
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card shadow-xl"
                    >
                        {/* Header dialog */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-6 py-4">
                            <div>
                                <h2
                                    id="transaction-detail-title"
                                    className="text-lg font-bold"
                                >
                                    Detail Transaksi
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    {selectedTransaction.code}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCloseDetail}
                                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                                Tutup
                            </button>
                        </div>

                        <div className="space-y-6 p-6">
                            {isDetailLoading ? (
                                <div className="py-16 text-center text-muted-foreground">
                                    <RefreshCw className="mx-auto mb-3 size-6 animate-spin" />
                                    Memuat detail transaksi...
                                </div>
                            ) : detailError ? (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                    <p>{detailError}</p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleOpenDetail(selectedTransaction)
                                        }
                                        className="mt-2 font-semibold underline"
                                    >
                                        Coba lagi
                                    </button>
                                </div>
                            ) : transactionDetail ? (
                                <>
                                    {/* Informasi transaksi */}
                                    <section>
                                        <h3 className="mb-3 text-sm font-semibold">
                                            Informasi Transaksi
                                        </h3>

                                        <div className="grid grid-cols-2 gap-4 rounded-lg border border-border p-4">
                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Kode Transaksi
                                                </p>
                                                <p className="mt-1 break-all text-sm font-semibold">
                                                    {transactionDetail.code}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Tanggal
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    {formatDate(transactionDetail.transactionDate)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Pelanggan
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    {transactionDetail.customer?.fullName ??
                                                        'Pelanggan umum'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Kasir
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    {transactionDetail.user.fullName}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Toko
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    {transactionDetail.store.name}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Shift
                                                </p>
                                                <p className="mt-1 text-sm font-medium">
                                                    #{transactionDetail.shift.id}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Status
                                                </p>
                                                <span
                                                    className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusClass(transactionDetail.status)}`}
                                                >
                                                    {getStatusLabel(transactionDetail.status)}
                                                </span>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Rincian produk */}
                                    <section>
                                        <h3 className="mb-3 text-sm font-semibold">
                                            Rincian Produk
                                        </h3>

                                        {transactionDetail.items.length === 0 ? (
                                            <p className="rounded-lg border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                                                Tidak ada rincian produk.
                                            </p>
                                        ) : (
                                            <div className="overflow-x-auto rounded-lg border border-border">
                                                <table className="w-full min-w-[500px] text-sm">
                                                    <thead className="bg-muted/50">
                                                        <tr className="text-left text-xs text-muted-foreground">
                                                            <th className="px-4 py-3">Produk</th>
                                                            <th className="px-4 py-3 text-right">Qty</th>
                                                            <th className="px-4 py-3 text-right">Harga</th>
                                                            <th className="px-4 py-3 text-right">Subtotal</th>
                                                        </tr>
                                                    </thead>

                                                    <tbody className="divide-y divide-border">
                                                        {transactionDetail.items.map((item) => (
                                                            <tr key={item.id}>
                                                                <td className="px-4 py-3">
                                                                    <p className="font-medium">
                                                                        {item.product.name}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                                        {item.product.sku}
                                                                    </p>

                                                                    {item.variant && (
                                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                                            Varian: {item.variant.name}
                                                                        </p>
                                                                    )}

                                                                    {item.notes && (
                                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                                            {item.notes}
                                                                        </p>
                                                                    )}
                                                                </td>

                                                                <td className="px-4 py-3 text-right tabular-nums">
                                                                    {item.quantity}
                                                                </td>

                                                                <td className="px-4 py-3 text-right tabular-nums">
                                                                    {formatCurrency(
                                                                        decimalToNumber(item.unitPrice),
                                                                    )}
                                                                </td>

                                                                <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                                                    {formatCurrency(
                                                                        decimalToNumber(item.subtotal),
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </section>

                                    {/* Ringkasan nominal */}
                                    <section>
                                        <h3 className="mb-3 text-sm font-semibold">
                                            Ringkasan Transaksi
                                        </h3>

                                        <div className="space-y-3 rounded-lg border border-border p-4">
                                            <div className="flex justify-between gap-4 text-sm">
                                                <span className="text-muted-foreground">
                                                    Subtotal
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatCurrency(
                                                        decimalToNumber(transactionDetail.subtotal),
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between gap-4 text-sm">
                                                <span className="text-muted-foreground">
                                                    Diskon
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatCurrency(
                                                        decimalToNumber(transactionDetail.discountAmount),
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between gap-4 text-sm">
                                                <span className="text-muted-foreground">
                                                    Pajak
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatCurrency(
                                                        decimalToNumber(transactionDetail.taxAmount),
                                                    )}
                                                </span>
                                            </div>

                                            <div className="border-t border-border pt-3">
                                                <div className="flex justify-between gap-4">
                                                    <span className="font-semibold">
                                                        Total Transaksi
                                                    </span>
                                                    <span className="text-lg font-bold tabular-nums">
                                                        {formatCurrency(
                                                            decimalToNumber(transactionDetail.totalAmount),
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Riwayat pembayaran */}
                                    <section>
                                        <h3 className="mb-3 text-sm font-semibold">
                                            Riwayat Pembayaran
                                        </h3>

                                        {transactionDetail.payments.length === 0 ? (
                                            <div className="rounded-lg border border-dashed border-border p-6 text-center">
                                                <CreditCard className="mx-auto mb-2 size-6 text-muted-foreground/50" />

                                                <p className="text-sm font-medium">
                                                    Belum ada pembayaran
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {transactionDetail.payments.map((payment) => (
                                                    <div
                                                        key={payment.id}
                                                        className="rounded-lg border border-border p-4"
                                                    >
                                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                            <div>
                                                                <p className="text-sm font-semibold">
                                                                    {payment.paymentMethod.name}
                                                                </p>

                                                                <p className="mt-1 text-xs text-muted-foreground">
                                                                    {formatDate(payment.paymentDate)}
                                                                </p>
                                                            </div>

                                                            <p className="text-base font-bold tabular-nums">
                                                                {formatCurrency(
                                                                    decimalToNumber(payment.amount),
                                                                )}
                                                            </p>
                                                        </div>

                                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                                            <span
                                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                                    payment.status === 'SUCCESS'
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : 'bg-amber-50 text-amber-700'
                                                                }`}
                                                            >
                                                                {payment.status}
                                                            </span>

                                                            {payment.referenceNumber && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    Ref: {payment.referenceNumber}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {payment.notes && (
                                                            <p className="mt-2 text-xs text-muted-foreground">
                                                                Catatan: {payment.notes}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </section>
                                </>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
