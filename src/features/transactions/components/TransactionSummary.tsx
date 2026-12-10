
import { decimalToNumber, formatCurrency } from '@/lib/decimal';
import type { CartItem } from '../transactions.types';

interface TransactionSummaryProps {
    items: CartItem[];
}

export default function TransactionSummary({
    items,
}: TransactionSummaryProps) {
    const subtotal = items.reduce((total, item) => {
        const unitPrice = decimalToNumber(item.product.basePrice);

        return total + unitPrice * item.quantity;
    }, 0);

    const discount = items.reduce(
        (total, item) => total + item.discountAmount,
        0,
    );

    const estimatedTotal = Math.max(0, subtotal - discount);

    return (
        <div className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="tabular-nums text-slate-700">
                    {formatCurrency(subtotal)}
                </span>
            </div>

            <div className="flex justify-between text-sm">
                <span className="text-slate-500">Diskon</span>
                <span className="tabular-nums text-red-600">
                    -{formatCurrency(discount)}
                </span>
            </div>

            <div className="flex justify-between text-sm">
                <span className="text-slate-500">Pajak</span>
                <span className="text-slate-400">Belum dikonfigurasi</span>
            </div>

            <div className="flex justify-between border-t border-slate-200 pt-3">
                <span className="font-semibold text-slate-900">
                    Estimasi total
                </span>

                <span className="text-lg font-bold tabular-nums text-blue-600">
                    {formatCurrency(estimatedTotal)}
                </span>
            </div>

            <p className="text-xs text-slate-400">
                Nilai ini merupakan estimasi berdasarkan harga katalog.
                Total final ditentukan oleh backend.
            </p>
        </div>
    );
}
