
import { useState, type FormEvent } from 'react';

import { useAuth } from '@/features/auth/useAuth';
import { useShift } from '@/features/shifts/useShift';

interface OpenShiftFormProps {
    onSuccess?: () => void;
}

function formatRupiah(value: string): string {
    if (!value) return '';

    return new Intl.NumberFormat('id-ID').format(Number(value));
}

export default function OpenShiftForm({ onSuccess }: OpenShiftFormProps) {
    const { user } = useAuth();
    const { openShift } = useShift();

    const [openingCash, setOpeningCash] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!user) {
            setError('Informasi user tidak tersedia.');
            return;
        }

        const amount = Number(openingCash);

        if (!Number.isSafeInteger(amount) || amount < 0) {
            setError('Masukkan nominal kas awal yang valid.');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            await openShift({
                storeId: user.storeId,
                openingCash: amount,
            });

            setOpeningCash('');
            onSuccess?.();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Gagal membuka shift.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCashChange = (value: string) => {
        setOpeningCash(value.replace(/\D/g, ''));
        setError(null);
    };

    if (!user) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                Informasi user tidak tersedia.
            </div>
        );
    }

    return (
        <section className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                    Persiapan operasional
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                    Buka Shift Baru
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Catat modal awal sebelum mulai melayani transaksi.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
                <div className="grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Kasir
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                            {user.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                            @{user.username}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Toko
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                            {user.store?.name ?? '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                            {user.store?.code ?? '-'}
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    <label
                        htmlFor="openingCash"
                        className="block text-sm font-semibold text-slate-800"
                    >
                        Modal Kas Awal
                    </label>

                    <div className="flex min-h-14 items-center rounded-lg border border-slate-300 bg-white px-4 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                        <span className="mr-3 text-lg font-semibold text-slate-400">
                            Rp
                        </span>
                        <input
                            id="openingCash"
                            type="text"
                            inputMode="numeric"
                            value={formatRupiah(openingCash)}
                            onChange={(event) =>
                                handleCashChange(event.target.value)
                            }
                            placeholder="0"
                            required
                            disabled={isSubmitting}
                            className="min-w-0 flex-1 bg-transparent py-3 text-xl font-bold tabular-nums text-slate-900 outline-none placeholder:text-slate-300 disabled:opacity-50"
                        />
                        <span className="text-xs font-medium text-slate-400">
                            IDR
                        </span>
                    </div>

                    <p className="text-xs text-slate-500">
                        Masukkan jumlah uang tunai yang tersedia di laci kasir.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting || openingCash === ''}
                    className="flex min-h-12 w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                    {isSubmitting ? 'Membuka shift...' : 'Mulai Operasional'}
                </button>
            </form>
        </section>
    );
}
