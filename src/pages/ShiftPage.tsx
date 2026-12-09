
import { useState } from 'react';

import { useAuth } from '@/features/auth/useAuth';
import { useShift } from '@/features/shifts/useShift';
import OpenShiftForm from '@/features/shifts/components/OpenShiftForm';
import CloseShiftForm from '@/features/shifts/components/CloseShiftForm';
import { decimalToNumber } from '@/features/shifts/shifts.utils';
import type { Shift } from '@/features/shifts/shifts.types';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

function CashierInfo() {
    const { user } = useAuth();

    const items = [
        { label: 'Nama kasir', value: user?.fullName },
        { label: 'Username', value: user?.username },
        { label: 'Role', value: user?.role?.name },
        { label: 'Toko', value: user?.store?.name },
    ];

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">
                    Informasi Kasir
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Identitas pengguna yang sedang menjalankan shift.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {items.map((item) => (
                    <div key={item.label} className="min-w-0">
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                            {item.label}
                        </p>
                        <p className="truncate text-sm font-semibold text-slate-900">
                            {item.value ?? '-'}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}

function SummaryItem({
    label,
    value,
    valueClassName = 'text-slate-900',
}: {
    label: string;
    value: string;
    valueClassName?: string;
}) {
    return (
        <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-sm text-slate-600">{label}</span>
            <strong className={`text-right text-sm ${valueClassName}`}>
                {value}
            </strong>
        </div>
    );
}

export default function ShiftPage() {
    const { currentShift, isLoading, error } = useShift();
    const [closedShift, setClosedShift] = useState<Shift | null>(null);

    if (isLoading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Memuat informasi shift...
                </p>
            </div>
        );
    }

    if (closedShift) {
        const variance = decimalToNumber(closedShift.variance ?? 0);

        return (
            <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
                <header>
                    <div className="mb-2 inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Shift berhasil ditutup
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Ringkasan Penutupan
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Berikut hasil akhir operasional shift #{closedShift.id}.
                    </p>
                </header>

                <CashierInfo />

                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Detail Kas
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Shift #{closedShift.id}
                            </p>
                        </div>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {closedShift.status}
                        </span>
                    </div>

                    <div className="p-5">
                        <div className="divide-y divide-slate-100">
                            <SummaryItem
                                label="Modal kas awal"
                                value={formatCurrency(
                                    decimalToNumber(closedShift.openingCash),
                                )}
                            />

                            <SummaryItem
                                label="Kas fisik saat penutupan"
                                value={formatCurrency(
                                    decimalToNumber(closedShift.closingCash ?? 0),
                                )}
                            />

                            <SummaryItem
                                label="Kas yang diharapkan"
                                value={formatCurrency(
                                    decimalToNumber(closedShift.expectedCash ?? 0),
                                )}
                            />
                        </div>

                        <div className="mt-4 rounded-lg bg-slate-50 p-4">
                            <p className="text-sm font-medium text-slate-600">
                                Selisih kas
                            </p>

                            <p
                                className={`mt-2 text-2xl font-bold tabular-nums ${
                                    variance < 0
                                        ? 'text-red-600'
                                        : variance > 0
                                          ? 'text-amber-600'
                                          : 'text-emerald-600'
                                }`}
                            >
                                {formatCurrency(variance)}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {variance < 0
                                    ? 'Kas fisik kurang dari kas yang diharapkan.'
                                    : variance > 0
                                      ? 'Kas fisik lebih dari kas yang diharapkan.'
                                      : 'Kas fisik sesuai dengan kas yang diharapkan.'}
                            </p>
                        </div>

                        <div className="mt-4 border-t border-slate-100 pt-4">
                            <SummaryItem
                                label="Waktu penutupan"
                                value={closedShift.closedAt ?? '-'}
                            />
                        </div>
                    </div>
                </section>

                <button
                    type="button"
                    onClick={() => setClosedShift(null)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:w-auto"
                >
                    Buka Shift Baru
                </button>
            </div>
        );
    }

    if (error && !currentShift) {
        return (
            <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5">
                <h2 className="font-semibold text-red-800">
                    Gagal memuat informasi shift
                </h2>
                <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
        );
    }

    if (!currentShift) {
        return (
            <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
                <header>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Manajemen Shift
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Buka shift terlebih dahulu sebelum memulai operasional.
                    </p>
                </header>

                <OpenShiftForm />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Manajemen Shift
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Pantau informasi kasir dan operasional shift aktif.
                    </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    SHIFT AKTIF
                </span>
            </header>

            <CashierInfo />

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Informasi Operasional
                        </p>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                            Shift #{currentShift.id}
                        </h2>
                    </div>

                    <div className="space-y-5 p-5">
                        <div className="rounded-lg bg-blue-50 p-4">
                            <p className="text-sm font-medium text-blue-700">
                                Modal kas awal
                            </p>
                            <p className="mt-2 text-2xl font-bold tabular-nums text-blue-900">
                                {formatCurrency(
                                    decimalToNumber(currentShift.openingCash),
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Waktu pembukaan
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                {currentShift.openedAt}
                            </p>
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <p className="text-xs leading-relaxed text-slate-500">
                                Pastikan seluruh transaksi dan uang tunai telah
                                diperiksa sebelum melakukan penutupan shift.
                            </p>
                        </div>
                    </div>
                </div>

                <CloseShiftForm
                    shiftId={currentShift.id}
                    onClosed={setClosedShift}
                />
            </section>
        </div>
    );
}
