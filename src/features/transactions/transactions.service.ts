
import { api } from '@/lib/api';

import type {
    ApiResponse,
    ProductListData,
    Customer,
    PaymentMethod,
    CreateTransactionRequest,
    Transaction,
    CreatePaymentsRequest,
    CreatePaymentsResponse,
    TransactionQuery,
    TransactionListData,
    TransactionDetail,
} from './transactions.types';


async function getProducts(
    page = 1,
    limit = 20,
): Promise<ProductListData> {
    const response = await api.get<ApiResponse<ProductListData>>(
        '/products',
        {
            params: {
                page,
                limit,
            },
        },
    );

    return response.data.data;
}


async function getCustomers(): Promise<Customer[]> {
    const response = await api.get<ApiResponse<Customer[]>>(
        '/customers',
    );

    return response.data.data;
}


async function getPaymentMethods(): Promise<PaymentMethod[]> {
    const response = await api.get<ApiResponse<PaymentMethod[]>>(
        '/payment-methods',
    );

    return response.data.data;
}


async function createTransaction(
    payload: CreateTransactionRequest,
): Promise<Transaction> {
    const response = await api.post<ApiResponse<Transaction>>(
        '/transactions',
        payload,
    );

    return response.data.data;
}


async function createPayments(
    transactionId: string,
    payload: CreatePaymentsRequest,
): Promise<CreatePaymentsResponse> {
    const response = await api.post<ApiResponse<CreatePaymentsResponse>>(
        `/payments/transactions/${encodeURIComponent(transactionId)}/payments`,
        payload,
    );

    return response.data.data;
}


export const transactionsService = {
    getProducts,
    getCustomers,
    getPaymentMethods,
    createTransaction,
    createPayments,
    getTransactions,
    getTransactionById,
};


async function getTransactions(
    query: TransactionQuery = {},
): Promise<TransactionListData> {
    const response = await api.get<ApiResponse<TransactionListData>>(
        '/transactions',
        {
            params: query,
        },
    );

    return response.data.data;
}

async function getTransactionById(
    id: string,
): Promise<TransactionDetail> {
    const response = await api.get<ApiResponse<TransactionDetail>>(
        `/transactions/${encodeURIComponent(id)}`,
    );

    return response.data.data;
}
