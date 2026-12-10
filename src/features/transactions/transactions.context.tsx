
import {
    createContext,
    useCallback,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import { decimalToNumber } from '@/lib/decimal';

import { transactionsService } from './transactions.service';

import type {
    CartItem,
    CreatePaymentsRequest,
    CreatePaymentsResponse,
    Customer,
    PaymentMethod,
    Product,
    ProductPagination,
    ReceiptCustomerSnapshot,
    ReceiptItemSnapshot,
    ReceiptPaymentSnapshot,
    ReceiptSnapshot,
    Transaction,
} from './transactions.types';

interface PendingTransaction {
    transaction: Transaction;
    paymentResult: CreatePaymentsResponse | null;
    receiptItems: ReceiptItemSnapshot[];
    receiptCustomer: ReceiptCustomerSnapshot | null;
}

interface TransactionsContextValue {
    products: Product[];
    productPagination: ProductPagination | null;
    customers: Customer[];
    paymentMethods: PaymentMethod[];

    cart: CartItem[];
    selectedCustomer: Customer | null;
    pendingTransaction: PendingTransaction | null;

    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;
    receiptSnapshot: ReceiptSnapshot | null;

    loadInitialData: () => Promise<void>;
    addToCart: (product: Product) => void;
    updateCartItem: (
        productId: number,
        changes: Partial<Pick<CartItem, 'quantity' | 'discountAmount' | 'notes'>>,
    ) => void;
    removeFromCart: (productId: number) => void;
    clearCart: () => void;
    selectCustomer: (customer: Customer | null) => void;

    createTransaction: (taxRate?: number) => Promise<Transaction>;
    submitPayments: (
        payload: CreatePaymentsRequest,
    ) => Promise<CreatePaymentsResponse>;
}

export const TransactionsContext =
    createContext<TransactionsContextValue | undefined>(undefined);

interface TransactionsProviderProps {
    children: ReactNode;
}

export function TransactionsProvider({
    children,
}: TransactionsProviderProps) {
    const [receiptSnapshot, setReceiptSnapshot] =
        useState<ReceiptSnapshot | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [productPagination, setProductPagination] =
        useState<ProductPagination | null>(null);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedCustomer, setSelectedCustomer] =
        useState<Customer | null>(null);

    const [pendingTransaction, setPendingTransaction] =
        useState<PendingTransaction | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);


    const loadInitialData = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const [productResult, customerResult, paymentMethodResult] =
                await Promise.all([
                    transactionsService.getProducts(1, 20),
                    transactionsService.getCustomers(),
                    transactionsService.getPaymentMethods(),
                ]);

            setProducts(
                productResult.data.filter((product) => product.isActive),
            );

            setProductPagination(productResult.meta);

            setCustomers(
                customerResult.filter((customer) => customer.isActive),
            );

            setPaymentMethods(
                paymentMethodResult.filter((method) => method.isActive),
            );
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Gagal memuat data transaksi.';

            setError(message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);


    const addToCart = useCallback((product: Product) => {
        if (!product.isActive) return;

        setCart((currentCart) => {
            const existingItem = currentCart.find(
                (item) => item.product.id === product.id,
            );

            if (existingItem) {
                return currentCart.map((item) =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item,
                );
            }

            return [
                ...currentCart,
                {
                    product,
                    quantity: 1,
                    discountAmount: 0,
                    notes: '',
                },
            ];
        });
    }, []);


    const updateCartItem = useCallback(
        (
            productId: number,
            changes: Partial<
                Pick<CartItem, 'quantity' | 'discountAmount' | 'notes'>
            >,
        ) => {
            setCart((currentCart) =>
                currentCart.map((item) => {
                    if (item.product.id !== productId) return item;

                    return {
                        ...item,
                        ...changes,
                    };
                }),
            );
        },
        [],
    );


    const removeFromCart = useCallback((productId: number) => {
        setCart((currentCart) =>
            currentCart.filter((item) => item.product.id !== productId),
        );
    }, []);


    const clearCart = useCallback(() => {
        setCart([]);
    }, []);


    const selectCustomer = useCallback((customer: Customer | null) => {
        setSelectedCustomer(customer);
    }, []);


    const createTransaction = useCallback(
        async (taxRate = 0): Promise<Transaction> => {
            if (pendingTransaction) {
                throw new Error(
                    'Masih ada transaksi yang belum diselesaikan. Selesaikan pembayaran transaksi tersebut terlebih dahulu.',
                );
            }

            if (cart.length === 0) {
                throw new Error('Keranjang transaksi masih kosong.');
            }

            if (!Number.isFinite(taxRate) || taxRate < 0) {
                throw new Error('Tax rate tidak valid.');
            }

            if (
                cart.some(
                    (item) =>
                        !Number.isInteger(item.quantity) ||
                        item.quantity < 1 ||
                        !Number.isFinite(item.discountAmount) ||
                        item.discountAmount < 0,
                )
            ) {
                throw new Error('Kuantitas atau diskon produk tidak valid.');
            }

            setIsSubmitting(true);
            setError(null);

            const cartSnapshot = cart.map((item) => ({
                productId: item.product.id,
                sku: item.product.sku,
                name: item.product.name,
                quantity: item.quantity,
            }));

            const customerSnapshot = selectedCustomer
                ? {
                    fullName: selectedCustomer.fullName,
                    code: selectedCustomer.code,
                    phone: selectedCustomer.phone,
                }
                : null;

            try {
                const transaction =
                    await transactionsService.createTransaction({
                        customerId: selectedCustomer?.id ?? null,
                        taxRate,
                        items: cart.map((item) => ({
                            productId: item.product.id,
                            quantity: item.quantity,
                            ...(item.discountAmount > 0 && {
                                discountAmount: item.discountAmount,
                            }),
                            ...(item.notes.trim() && {
                                notes: item.notes.trim(),
                            }),
                        })),
                    });


                setPendingTransaction({
                    transaction,
                    paymentResult: null,

                    receiptItems: transaction.items.map((item) => {
                        const product = cartSnapshot.find(
                            (cartItem) => cartItem.productId === item.productId,
                        );

                        return {
                            productId: item.productId,
                            sku: product?.sku ?? '',
                            name: product?.name ?? `Produk #${item.productId}`,
                            quantity: item.quantity,
                            unitPrice: item.unitPrice,
                            discountAmount: item.discountAmount,
                            subtotal: item.subtotal,
                            notes: item.notes,
                        };
                    }),

                    receiptCustomer: customerSnapshot,
                });

                return transaction;
            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : 'Gagal membuat transaksi.';

                setError(message);
                throw err;
            } finally {
                setIsSubmitting(false);
            }
        },
        [cart, pendingTransaction, selectedCustomer],
    );


    const submitPayments = useCallback(
        async (
            payload: CreatePaymentsRequest,
        ): Promise<CreatePaymentsResponse> => {
            if (!pendingTransaction) {
                throw new Error('Tidak ada transaksi yang menunggu pembayaran.');
            }

            if (payload.payments.length === 0) {
                throw new Error('Tambahkan minimal satu metode pembayaran.');
            }

            if (
                payload.payments.some(
                    (payment) =>
                        !Number.isInteger(payment.paymentMethodId) ||
                        !Number.isFinite(payment.amount) ||
                        payment.amount <= 0,
                )
            ) {
                throw new Error('Data pembayaran tidak valid.');
            }

            setIsSubmitting(true);
            setError(null);

            try {
                const result = await transactionsService.createPayments(
                    pendingTransaction.transaction.id,
                    payload,
                );
                const paymentSnapshot: ReceiptPaymentSnapshot[] =
                    payload.payments.map((payment) => {
                        const method = paymentMethods.find(
                            (item) => item.id === payment.paymentMethodId,
                        );

                        return {
                            paymentMethodId: payment.paymentMethodId,
                            methodName: method?.name ?? 'Metode pembayaran',
                            methodType: method?.type ?? 'unknown',
                            amount: payment.amount,
                            referenceNumber: payment.referenceNumber ?? null,
                        };
                    });

                setReceiptSnapshot({
                    transaction: pendingTransaction.transaction,
                    items: pendingTransaction.receiptItems,
                    customer: pendingTransaction.receiptCustomer,
                    payments: paymentSnapshot,
                    paymentResult: result,
                });
                const remaining = decimalToNumber(result.remaining);

                if (remaining <= 0) {
                    setPendingTransaction(null);
                    setCart([]);
                    setSelectedCustomer(null);
                } else {
                    setPendingTransaction((current) =>
                        current
                            ? {
                                ...current,
                                paymentResult: result,
                            }
                            : current,
                    );
                }

                return result;
            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : 'Gagal memproses pembayaran.';

                setError(message);
                throw err;
            } finally {
                setIsSubmitting(false);
            }
        },
        [pendingTransaction, paymentMethods],
    );

    const value = useMemo<TransactionsContextValue>(
        () => ({
            products,
            productPagination,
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
        }),
        [
            products,
            productPagination,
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
        ],
    );

    return (
        <TransactionsContext.Provider value={value}>
            {children}
        </TransactionsContext.Provider>
    );
}
