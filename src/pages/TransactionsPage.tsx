
import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CreditCard, LoaderCircle } from 'lucide-react';

import ProductGrid from '@/features/transactions/components/ProductGrid';
import ProductSearch from '@/features/transactions/components/ProductSearch';
import CartPanel from '@/features/transactions/components/CartPanel';
import CustomerSelector from '@/features/transactions/components/CustomerSelector';
import TransactionSummary from '@/features/transactions/components/TransactionSummary';
import PaymentDialog from '@/features/transactions/components/PaymentDialog';

import { useTransactions } from '@/features/transactions/useTransactions';

import type { Transaction } from '@/features/transactions/transactions.types';

export default function TransactionsPage() {
    const {
        products,
        customers,
        paymentMethods,
        cart,
        selectedCustomer,
        pendingTransaction,
        isLoading,
        isSubmitting,
        error,
        loadInitialData,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        selectCustomer,
        createTransaction,
        submitPayments,
        receiptSnapshot,
    } = useTransactions();

    const [search, setSearch] = useState('');
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
    const [activeTransaction, setActiveTransaction] =
        useState<Transaction | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);


    useEffect(() => {
        loadInitialData().catch(() => undefined);
    }, [loadInitialData]);


    useEffect(() => {
        if (pendingTransaction) {
            setActiveTransaction(pendingTransaction.transaction);
        }
    }, [pendingTransaction]);


    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return products;

        return products.filter((product) =>
            [
                product.name,
                product.sku,
                product.barcode ?? '',
            ].some((value) => value.toLowerCase().includes(keyword)),
        );
    }, [products, search]);


    const handleStartPayment = async () => {
        setActionError(null);

        if (pendingTransaction) {
            setActiveTransaction(pendingTransaction.transaction);
            setPaymentDialogOpen(true);
            return;
        }

        if (cart.length === 0) {
            setActionError('Keranjang transaksi masih kosong.');
            return;
        }

        if (paymentMethods.length === 0) {
            setActionError('Tidak ada metode pembayaran yang aktif.');
            return;
        }

        try {
            const transaction = await createTransaction(0);

            setActiveTransaction(transaction);
            setPaymentDialogOpen(true);
        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : 'Gagal membuat transaksi.',
            );
        }
    };


    const handleClosePaymentDialog = () => {
        setPaymentDialogOpen(false);
        setActiveTransaction(null);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Memuat data transaksi...
                </p>
            </div>
        );
    }

    if (error && products.length === 0) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                <h2 className="font-semibold text-red-700">
                    Gagal memuat data transaksi
                </h2>

                <p className="mt-2 text-sm text-red-600">{error}</p>

                <button
                    type="button"
                    onClick={() => void loadInitialData().catch(() => undefined)}
                    className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                    Coba lagi
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <header>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Transaksi
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Kelola penjualan dan keranjang transaksi.
                </p>
            </header>

            {pendingTransaction && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-amber-900">
                            Ada transaksi yang belum lunas
                        </p>

                        <p className="mt-1 text-sm text-amber-800">
                            Transaksi {pendingTransaction.transaction.code}
                            {' '}masih memiliki pembayaran yang belum diselesaikan.
                        </p>

                        <p className="mt-1 text-xs text-amber-700">
                            Selesaikan pembayaran sebelum membuat transaksi baru.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <section className="min-w-0 space-y-4">
                    <ProductSearch
                        value={search}
                        onChange={setSearch}
                    />

                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-slate-800">
                            Katalog Produk
                        </h2>

                        <span className="text-xs text-slate-500">
                            {filteredProducts.length} produk
                        </span>
                    </div>

                    <ProductGrid
                        products={filteredProducts}
                        onSelect={(product) => {
                            if (!pendingTransaction) {
                                addToCart(product);
                            }
                        }}
                    />
                </section>

                <aside className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Keranjang
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            {cart.reduce(
                                (total, item) => total + item.quantity,
                                0,
                            )} barang dalam keranjang
                        </p>
                    </div>

                    <CustomerSelector
                        customers={customers}
                        selectedCustomer={selectedCustomer}
                        onSelect={(customer) => {
                            if (!pendingTransaction) {
                                selectCustomer(customer);
                            }
                        }}
                    />

                    <CartPanel
                        items={cart}
                        onUpdate={(productId, changes) => {
                            if (!pendingTransaction) {
                                updateCartItem(productId, changes);
                            }
                        }}
                        onRemove={(productId) => {
                            if (!pendingTransaction) {
                                removeFromCart(productId);
                            }
                        }}
                        onClear={() => {
                            if (!pendingTransaction) {
                                clearCart();
                            }
                        }}
                    />

                    <TransactionSummary items={cart} />

                    {actionError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {actionError}
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => void handleStartPayment()}
                        disabled={
                            isSubmitting ||
                            (!pendingTransaction && cart.length === 0) ||
                            paymentMethods.length === 0
                        }
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                            <CreditCard size={18} />
                        )}

                        {isSubmitting
                            ? 'Memproses...'
                            : pendingTransaction
                                ? 'Lanjutkan Pembayaran'
                                : 'Buat Transaksi & Bayar'}
                    </button>
                </aside>
            </div>

            {activeTransaction && (
                <PaymentDialog
                    open={paymentDialogOpen}
                    transaction={activeTransaction}
                    paymentMethods={paymentMethods}
                    isSubmitting={isSubmitting}
                    receiptSnapshot={receiptSnapshot}
                    onClose={handleClosePaymentDialog}
                    onSubmit={submitPayments}
                />
            )}
        </div>
    );
}
