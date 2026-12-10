
import type { Customer } from '../transactions.types';

interface CustomerSelectorProps {
    customers: Customer[];
    selectedCustomer: Customer | null;
    onSelect: (customer: Customer | null) => void;
}

export default function CustomerSelector({
    customers,
    selectedCustomer,
    onSelect,
}: CustomerSelectorProps) {
    return (
        <div>
            <label
                htmlFor="transaction-customer"
                className="mb-2 block text-sm font-medium text-slate-700"
            >
                Pelanggan
            </label>

            <select
                id="transaction-customer"
                value={selectedCustomer?.id ?? ''}
                onChange={(event) => {
                    const customer =
                        customers.find(
                            (item) => item.id === event.target.value,
                        ) ?? null;

                    onSelect(customer);
                }}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
                <option value="">Pelanggan umum</option>

                {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                        {customer.fullName} ({customer.code})
                    </option>
                ))}
            </select>

            {selectedCustomer && (
                <div className="mt-2 rounded-lg bg-slate-50 p-3">
                    <p className="text-sm font-medium text-slate-800">
                        {selectedCustomer.fullName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {selectedCustomer.phone || 'Nomor telepon tidak tersedia'}
                    </p>
                </div>
            )}
        </div>
    );
}
