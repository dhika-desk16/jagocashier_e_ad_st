
import type { DecimalValue } from '@/types/decimal.types';


export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    meta?: {
        durationMs?: number;
    };
}


export interface ProductPagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}


export interface Product {
    id: number;
    sku: string;
    name: string;
    description: string | null;
    categoryId: number;
    basePrice: DecimalValue;
    costPrice: DecimalValue;
    barcode: string | null;
    imageUrl: string | null;
    isActive: boolean;
    trackInventory: boolean;
    hasExpiry: boolean;
    createdAt: string;
    updatedAt: string;
}


export interface ProductListData {
    data: Product[];
    meta: ProductPagination;
}


export interface Customer {
    id: string;
    code: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    birthDate: string | null;
    gender: string | null;
    registeredAt: string;
    lastVisit: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}


export interface PaymentMethod {
    id: number;
    name: string;
    type: string;
    isActive: boolean;
    configuration: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
}


export interface CreateTransactionItemRequest {
    productId: number;
    variantId?: number;
    quantity: number;
    discountAmount?: number;
    notes?: string;
}


export interface CreateTransactionRequest {
    customerId?: string | null;
    taxRate: number;
    items: CreateTransactionItemRequest[];
}


export interface TransactionItem {
    id: string;
    transactionId: string;
    productId: number;
    variantId: number | null;
    quantity: number;
    unitPrice: DecimalValue;
    discountAmount: DecimalValue;
    subtotal: DecimalValue;
    notes: string | null;
    createdAt: string;
}


export type TransactionStatus =
    | 'PENDING'
    | 'PAID'
    | 'PARTIAL'
    | 'CANCELLED';

export interface Transaction {
    id: string;
    code: string;
    storeId: number;
    shiftId: number;
    userId: number;
    customerId: string | null;
    subtotal: DecimalValue;
    discountAmount: DecimalValue;
    taxAmount: DecimalValue;
    totalAmount: DecimalValue;
    status: TransactionStatus;
    transactionDate: string;
    createdAt: string;
    updatedAt: string;
    items: TransactionItem[];
}

export interface CreatePaymentItemRequest {
    paymentMethodId: number;
    amount: number;
    referenceNumber?: string;
}

export interface CreatePaymentsRequest {
    payments: CreatePaymentItemRequest[];
    dueDate?: string;
}

export interface CreatePaymentsResponse {
    transactionId: string;
    status: TransactionStatus;
    totalAmount: DecimalValue;
    paid: DecimalValue;
    remaining: DecimalValue;
    change: DecimalValue;
}

export interface CartItem {
    product: Product;
    quantity: number;
    discountAmount: number;
    notes: string;
}


export interface CreatePaymentsRequest {
    payments: CreatePaymentItemRequest[];
    dueDate?: string;
}



export interface TransactionHistoryItem {
    id: string;
    code: string;
    storeId: number;
    shiftId: number;
    userId: number;
    customerId: string | null;
    subtotal: DecimalValue;
    discountAmount: DecimalValue;
    taxAmount: DecimalValue;
    totalAmount: DecimalValue;
    status: TransactionStatus;
    transactionDate: string;
    createdAt: string;
    updatedAt: string;

    customer: Pick<Customer, 'id' | 'code' | 'fullName' | 'phone'> | null;

    user: {
        id: number;
        username: string;
        fullName: string;
    };

    shift: {
        id: number;
        status: string;
        openedAt: string;
        closedAt: string | null;
    };

    _count: {
        items: number;
        payments: number;
    };
}



export interface PaymentRecord {
    id: string;
    transactionId: string;
    paymentMethodId: number;
    amount: DecimalValue;
    status: string;
    referenceNumber: string | null;
    paymentDate: string;
    notes: string | null;
    createdAt: string;
}

export interface ReceiptItemSnapshot {
    productId: number;
    sku: string;
    name: string;
    quantity: number;
    unitPrice: DecimalValue;
    discountAmount: DecimalValue;
    subtotal: DecimalValue;
    notes: string | null;
}

export interface ReceiptCustomerSnapshot {
    fullName: string;
    code: string;
    phone: string | null;
}


export interface ReceiptPaymentSnapshot {
    paymentMethodId: number;
    methodName: string;
    methodType: string;
    amount: DecimalValue;
    referenceNumber: string | null;
}

export interface ReceiptSnapshot {
    transaction: Transaction;
    items: ReceiptItemSnapshot[];
    customer: ReceiptCustomerSnapshot | null;
    payments: ReceiptPaymentSnapshot[];
    paymentResult: CreatePaymentsResponse;
}


export interface TransactionPagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}

export interface TransactionQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: TransactionStatus;
    fromDate?: string;
    toDate?: string;
}

export interface TransactionListData {
    data: TransactionHistoryItem[];
    meta: TransactionPagination;
}


export interface TransactionDetail extends TransactionHistoryItem {
    store: {
        id: number;
        code: string;
        name: string;
    };

    shift: TransactionHistoryItem['shift'] & {
        openingCash: DecimalValue;
        closingCash: DecimalValue | null;
    };

    items: Array<{
        id: string;
        transactionId: string;
        productId: number;
        variantId: number | null;
        quantity: number;
        unitPrice: DecimalValue;
        discountAmount: DecimalValue;
        subtotal: DecimalValue;
        notes: string | null;
        product: {
            id: number;
            sku: string;
            name: string;
        };
        variant: {
            id: number;
            name: string;
            type: string;
            sku: string;
            priceAdjustment: DecimalValue;
        } | null;
    }>;

    payments: Array<PaymentRecord & {
        paymentMethod: {
            id: number;
            name: string;
            type: string;
        };
    }>;

    receivable: Record<string, unknown> | null;
}
