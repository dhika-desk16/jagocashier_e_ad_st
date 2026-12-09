
import { useState, type FormEvent } from 'react';

import { useShift } from '@/features/shifts/useShift';
import type { Shift } from '@/features/shifts/shifts.types';

function formatRupiah(value: string): string {
    if (!value) return '';

    return new Intl.NumberFormat('id-ID').format(Number(value));
}

function CashInput({
    id,
    label,
    description,
    value,
    onChange,
    disabled,
}: {
    id: string;
    label: string;
    description: string;
    value: string;
    onChange: (value: string) => void;
    disabled: boolean;
}) {
    return (
        <div className="space-y-2">
            <label
                htmlFor={id}
                className="block text-sm font-semibold text-slate-800"
            >
                {label}
            </label>

            <div className="flex min-h-12 items-center rounded-lg border border-slate-300 bg-white px-3 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <span className="mr-3 font-semibold text-slate-400">Rp</span>
                <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    value={formatRupiah(value)}
                    onChange={(event) =>
                        onChange(event.target.value.replace(/\D/g, ''))
                    }
                    placeholder="0"
                    required
                    disabled={disabled}
                    className="min-w-0 flex-1 bg-transparent py-3 text-base font-semibold tabular-nums text-slate-900 outline-none placeholder:text-slate-300 disabled:opacity-50"
                />
            </div>

            {value !== '' && Number.isSafeInteger(Number(value)) && (
                <p className="text-xs font-medium text-blue-700">
                    {formatRupiah(value)} rupiah
                </p>
            )}

            <p className="text-xs leading-relaxed text-slate-500">
                {description}
            </p>
        </div>
    );
}

interface CloseShiftFormProps {
    shiftId: number;
    onClosed: (shift: Shift) => void;
}

export default function CloseShiftForm({
    shiftId,
    onClosed,
}: CloseShiftFormProps) {
    const { closeShift } = useShift();

    const [closingCash, setClosingCash] = useState('');
    const [expectedCash, setExpectedCash] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(
        null,
    );

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setValidationError(null);

        const closingAmount = Number(closingCash);
        const expectedAmount = Number(expectedCash);

        if (
            closingCash.trim() === '' ||
            expectedCash.trim() === '' ||
            !Number.isSafeInteger(closingAmount) ||
            !Number.isSafeInteger(expectedAmount) ||
            closingAmount < 0 ||
            expectedAmount < 0
        ) {
            setValidationError('Masukkan kedua nominal kas dengan benar.');
            return;
        }

        setIsSubmitting(true);

        try {
            const closedShift = await closeShift(shiftId, {
                closingCash: closingAmount,
                expectedCash: expectedAmount,
            });

            onClosed(closedShift);
        } catch (err) {
            setValidationError(
                err instanceof Error
                    ? err.message
                    : 'Gagal menutup shift. Silakan coba lagi.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                    Akhiri operasional
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                    Tutup Shift
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Hitung dan masukkan jumlah kas sebelum mengakhiri shift.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
                <CashInput
                    id="closingCash"
                    label="Kas Fisik"
                    description="Total uang tunai yang benar-benar tersedia di laci kasir."
                    value={closingCash}
                    onChange={(value) => {
                        setClosingCash(value);
                        setValidationError(null);
                    }}
                    disabled={isSubmitting}
                />

                <div className="border-t border-slate-100" />

                <CashInput
                    id="expectedCash"
                    label="Kas yang Diharapkan"
                    description="Total kas yang seharusnya tersedia berdasarkan perhitungan Anda."
                    value={expectedCash}
                    onChange={(value) => {
                        setExpectedCash(value);
                        setValidationError(null);
                    }}
                    disabled={isSubmitting}
                />

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <p className="text-xs leading-relaxed text-amber-800">
                        Periksa kembali kedua nominal sebelum menutup shift.
                        Setelah berhasil, aplikasi akan menampilkan ringkasan
                        dan selisih kas dari respons server.
                    </p>
                </div>

                {validationError && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {validationError}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        closingCash === '' ||
                        expectedCash === ''
                    }
                    className="flex min-h-12 w-full items-center justify-center rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                    {isSubmitting ? 'Memproses penutupan...' : 'Konfirmasi Tutup Shift'}
                </button>
            </form>
        </section>
    );
}
