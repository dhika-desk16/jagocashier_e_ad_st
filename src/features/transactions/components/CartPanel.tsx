
import { Minus, Plus, Trash2 } from 'lucide-react';

import { formatCurrency, decimalToNumber } from '@/lib/decimal';
import type { CartItem } from '../transactions.types';

interface CartPanelProps {
    items: CartItem[];
    onUpdate: (
        productId: number,
        changes: Partial<Pick<CartItem, 'quantity' | 'discountAmount' | 'notes'>>,
    ) => void;
    onRemove: (productId: number) => void;
    onClear: () => void;
}

export default function CartPanel({
    items,
    onUpdate,
    onRemove,
    onClear,
}: CartPanelProps) {
    if (items.length === 0) {
        return (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 px-4 text-center">
                <p className="text-sm font-medium text-slate-600">
                    Keranjang masih kosong
                </p>
                <p className="mt-1 text-xs text-slate-400">
                    Pilih produk dari katalog untuk memulai transaksi.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                    {items.length} jenis produk
                </p>

                <button
                    type="button"
                    onClick={onClear}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                >
                    Kosongkan
                </button>
            </div>

            <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
                {items.map((item) => {
                    const unitPrice = decimalToNumber(item.product.basePrice);

                    return (
                        <div
                            key={item.product.id}
                            className="space-y-3 border-b border-slate-100 pb-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-800">
                                        {item.product.name}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        {item.product.sku}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        {formatCurrency(unitPrice)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onRemove(item.product.id)}
                                    aria-label={`Hapus ${item.product.name}`}
                                    className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500">
                                    Kuantitas
                                </span>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={item.quantity <= 1}
                                        onClick={() =>
                                            onUpdate(item.product.id, {
                                                quantity: item.quantity - 1,
                                            })
                                        }
                                        className="rounded-md border border-slate-200 p-1.5 disabled:opacity-40"
                                        aria-label="Kurangi kuantitas"
                                    >
                                        <Minus size={14} />
                                    </button>

                                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                                        {item.quantity}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            onUpdate(item.product.id, {
                                                quantity: item.quantity + 1,
                                            })
                                        }
                                        className="rounded-md border border-slate-200 p-1.5"
                                        aria-label="Tambah kuantitas"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                            </div>

                            <label className="block">
                                <span className="text-xs text-slate-500">
                                    Diskon item (Rp)
                                </span>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={item.discountAmount}
                                    onChange={(event) =>
                                        onUpdate(item.product.id, {
                                            discountAmount: Math.max(
                                                0,
                                                Number(event.target.value) || 0,
                                            ),
                                        })
                                    }
                                    className="mt-1 h-9 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                                />
                            </label>

                            <label className="block">
                                <span className="text-xs text-slate-500">
                                    Catatan item
                                </span>
                                <input
                                    type="text"
                                    value={item.notes}
                                    onChange={(event) =>
                                        onUpdate(item.product.id, {
                                            notes: event.target.value,
                                        })
                                    }
                                    placeholder="Catatan opsional..."
                                    className="mt-1 h-9 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                                />
                            </label>

                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">
                                    Estimasi subtotal
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {formatCurrency(
                                        Math.max(
                                            0,
                                            unitPrice * item.quantity -
                                                item.discountAmount,
                                        ),
                                    )}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
