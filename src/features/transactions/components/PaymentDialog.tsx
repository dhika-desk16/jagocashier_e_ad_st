
import { useEffect, useMemo, useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

import { decimalToNumber, formatCurrency } from '@/lib/decimal';

import type {
    CreatePaymentItemRequest,
    CreatePaymentsRequest,
    PaymentMethod,
    Transaction,
    CreatePaymentsResponse,
    ReceiptSnapshot,
} from '../transactions.types';
import { buildReceiptHtml, type ReceiptPaperWidth } from '../receipt.template';

interface PaymentDialogProps {
    open: boolean;
    transaction: Transaction;
    paymentMethods: PaymentMethod[];
    isSubmitting: boolean;
    receiptSnapshot: ReceiptSnapshot | null;
    onClose: () => void;
    onSubmit: (
        payload: CreatePaymentsRequest,
    ) => Promise<CreatePaymentsResponse>;
}

interface PaymentLine {
    id: number;
    paymentMethodId: number;
    amount: string;
    referenceNumber: string;
}

export default function PaymentDialog({
    open,
    transaction,
    paymentMethods,
    isSubmitting,
    receiptSnapshot,
    onClose,
    onSubmit,
}: PaymentDialogProps) {
    const [lines, setLines] = useState<PaymentLine[]>([]);
    const [dueDate, setDueDate] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] =
        useState<CreatePaymentsResponse | null>(null);

    const totalAmount = decimalToNumber(transaction.totalAmount);

    const enteredAmount = useMemo(
        () =>
            lines.reduce(
                (total, line) => total + (Number(line.amount) || 0),
                0,
            ),
        [lines],
    );

    const selectedMethods = useMemo(
        () =>
            lines.map((line) => ({
                ...line,
                method: paymentMethods.find(
                    (method) => method.id === line.paymentMethodId,
                ),
            })),
        [lines, paymentMethods],
    );

    const [paperWidth, setPaperWidth] =
        useState<ReceiptPaperWidth>(80);

    const [isPrinting, setIsPrinting] = useState(false);

    const [printError, setPrintError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;

        setLines([
            {
                id: Date.now(),
                paymentMethodId: paymentMethods[0]?.id ?? 0,
                amount: String(totalAmount),
                referenceNumber: '',
            },
        ]);

        setDueDate('');
        setError(null);
        setResult(null);
    }, [open, transaction.id, paymentMethods, totalAmount]);

    if (!open) return null;

    const addLine = () => {
        setLines((current) => [
            ...current,
            {
                id: Date.now() + current.length,
                paymentMethodId: paymentMethods[0]?.id ?? 0,
                amount: '',
                referenceNumber: '',
            },
        ]);
    };

    const updateLine = (
        id: number,
        changes: Partial<PaymentLine>,
    ) => {
        setLines((current) =>
            current.map((line) =>
                line.id === id ? { ...line, ...changes } : line,
            ),
        );
    };

    const removeLine = (id: number) => {
        setLines((current) => current.filter((line) => line.id !== id));
    };


    const handleSubmit = async () => {
        setError(null);

        const payments: CreatePaymentItemRequest[] = [];

        for (const line of lines) {
            const method = paymentMethods.find(
                (item) => item.id === line.paymentMethodId,
            );

            const amount = Number(line.amount);

            if (!method || !Number.isFinite(amount) || amount <= 0) {
                setError('Periksa metode pembayaran dan nominal.');
                return;
            }

            payments.push({
                paymentMethodId: line.paymentMethodId,
                amount,
                ...(line.referenceNumber.trim() && {
                    referenceNumber: line.referenceNumber.trim(),
                }),
            });
        }


        let remaining = totalAmount;

        for (const payment of payments) {
            const method = paymentMethods.find(
                (item) => item.id === payment.paymentMethodId,
            );

            if (!method) {
                setError('Metode pembayaran tidak ditemukan.');
                return;
            }

            const isCash = method.type.toLowerCase() === 'cash';


            if (!isCash && payment.amount > remaining) {
                setError(
                    'Nominal pembayaran non-tunai melebihi sisa tagihan.',
                );
                return;
            }


            const applied = Math.min(payment.amount, remaining);

            remaining -= applied;
        }


        if (remaining > 0 && !dueDate) {
            setError(
                'Tanggal jatuh tempo wajib diisi jika pembayaran belum lunas.',
            );
            return;
        }

        try {
            const response = await onSubmit({
                payments,
                ...(remaining > 0 && { dueDate }),
            });

            setResult(response);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Pembayaran gagal diproses.',
            );
        }
    };

    const handlePrintReceipt = async () => {
        if (!receiptSnapshot || isPrinting) return;

        setIsPrinting(true);
        setPrintError(null);

        try {
            const html = buildReceiptHtml(
                receiptSnapshot,
                paperWidth,
            );

            const result = await window.desktop.printing.printReceipt(html);

            if (!result.success) {
                setPrintError(
                    result.error ?? 'Printer gagal mencetak struk.',
                );
            }
        } catch (error) {
            setPrintError(
                error instanceof Error
                    ? error.message
                    : 'Terjadi kesalahan saat mencetak struk.',
            );
        } finally {
            setIsPrinting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-200 p-5">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Pembayaran Transaksi
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {transaction.code}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Tutup dialog"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-5 p-5">
                    <div className="rounded-lg bg-blue-50 p-4">
                        <p className="text-sm text-blue-700">
                            Total tagihan
                        </p>
                        <p className="mt-1 text-2xl font-bold text-blue-900">
                            {formatCurrency(totalAmount)}
                        </p>
                    </div>

                    {result ? (
                        <div className="space-y-3 rounded-lg border border-slate-200 p-4">
                            <h3 className="font-semibold text-slate-900">
                                Hasil pembayaran
                            </h3>

                            <div className="flex justify-between text-sm">
                                <span>Jumlah dibayar</span>
                                <strong>
                                    {formatCurrency(
                                        decimalToNumber(result.paid),
                                    )}
                                </strong>
                            </div>

                            <div className="flex justify-between text-sm">
                                <span>Sisa tagihan</span>
                                <strong>
                                    {formatCurrency(
                                        decimalToNumber(result.remaining),
                                    )}
                                </strong>
                            </div>

                            <div className="flex justify-between text-sm">
                                <span>Kembalian</span>
                                <strong>
                                    {formatCurrency(
                                        decimalToNumber(result.change),
                                    )}
                                </strong>
                            </div>

                            <div className="flex justify-between border-t pt-3">
                                <span className="font-semibold">Status</span>
                                <strong>{result.status}</strong>
                            </div>
                            <div className="space-y-2 border-t pt-3">
                                <label className="block text-sm font-medium text-slate-700">
                                    Ukuran kertas struk
                                </label>

                                <select
                                    value={paperWidth}
                                    onChange={(event) =>
                                        setPaperWidth(Number(event.target.value) as ReceiptPaperWidth)
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                >
                                    <option value={58}>58 mm</option>
                                    <option value={80}>80 mm</option>
                                </select>

                                {printError && (
                                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                        {printError}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={() => void handlePrintReceipt()}
                                    disabled={!receiptSnapshot || isPrinting}
                                    className="w-full rounded-lg border border-blue-600 px-4 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isPrinting ? 'Membuka dialog cetak...' : 'Cetak Struk'}
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Selesai
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-slate-800">
                                        Metode pembayaran
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={addLine}
                                        className="flex items-center gap-1 text-sm font-medium text-blue-600"
                                    >
                                        <Plus size={16} />
                                        Tambah metode
                                    </button>
                                </div>

                                {selectedMethods.map((line) => (
                                    <div
                                        key={line.id}
                                        className="space-y-3 rounded-lg border border-slate-200 p-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500">
                                                Metode pembayaran
                                            </span>

                                            {lines.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeLine(line.id)}
                                                    aria-label="Hapus metode pembayaran"
                                                    className="text-red-500"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>

                                        <select
                                            value={line.paymentMethodId}
                                            onChange={(event) =>
                                                updateLine(line.id, {
                                                    paymentMethodId: Number(
                                                        event.target.value,
                                                    ),
                                                })
                                            }
                                            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                        >
                                            {paymentMethods.map((method) => (
                                                <option
                                                    key={method.id}
                                                    value={method.id}
                                                >
                                                    {method.name}
                                                </option>
                                            ))}
                                        </select>

                                        <label className="block">
                                            <span className="text-xs text-slate-500">
                                                Nominal pembayaran
                                            </span>
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={line.amount}
                                                onChange={(event) =>
                                                    updateLine(line.id, {
                                                        amount: event.target.value,
                                                    })
                                                }
                                                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                            />
                                        </label>

                                        <label className="block">
                                            <span className="text-xs text-slate-500">
                                                Nomor referensi (opsional)
                                            </span>
                                            <input
                                                type="text"
                                                value={line.referenceNumber}
                                                onChange={(event) =>
                                                    updateLine(line.id, {
                                                        referenceNumber:
                                                            event.target.value,
                                                    })
                                                }
                                                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                            />
                                        </label>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 rounded-lg bg-slate-50 p-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">
                                        Total input
                                    </span>
                                    <strong>
                                        {formatCurrency(enteredAmount)}
                                    </strong>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">
                                        Tagihan
                                    </span>
                                    <strong>
                                        {formatCurrency(totalAmount)}
                                    </strong>
                                </div>
                            </div>

                            {enteredAmount < totalAmount && (
                                <label className="block">
                                    <span className="text-sm font-medium text-slate-700">
                                        Tanggal jatuh tempo piutang
                                    </span>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        min={new Date().toLocaleDateString('en-CA')}
                                        onChange={(event) =>
                                            setDueDate(event.target.value)
                                        }
                                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                    />
                                </label>
                            )}

                            {error && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={() => void handleSubmit()}
                                disabled={isSubmitting || paymentMethods.length === 0}
                                className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSubmitting
                                    ? 'Memproses pembayaran...'
                                    : 'Proses pembayaran'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
