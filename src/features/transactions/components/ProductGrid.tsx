
import { decimalToNumber, formatCurrency } from '@/lib/decimal';
import type { Product } from '../transactions.types';

interface ProductGridProps {
    products: Product[];
    onSelect: (product: Product) => void;
}

export default function ProductGrid({
    products,
    onSelect,
}: ProductGridProps) {
    if (products.length === 0) {
        return (
            <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-slate-300">
                <p className="text-sm text-slate-500">
                    Produk tidak ditemukan.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
                <button
                    key={product.id}
                    type="button"
                    onClick={() => onSelect(product)}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-blue-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <div className="flex aspect-[4/3] items-center justify-center bg-slate-100">
                        {product.imageUrl ? (
                            <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-3xl text-slate-300">
                                📦
                            </span>
                        )}
                    </div>

                    <div className="space-y-2 p-3">
                        <p className="line-clamp-2 min-h-10 text-sm font-semibold text-slate-800">
                            {product.name}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                            {product.sku}
                        </p>

                        <p className="text-sm font-bold text-blue-600">
                            {formatCurrency(
                                decimalToNumber(product.basePrice),
                            )}
                        </p>
                    </div>
                </button>
            ))}
        </div>
    );
}
