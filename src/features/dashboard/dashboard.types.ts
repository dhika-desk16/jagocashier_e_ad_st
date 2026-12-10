export interface DashboardSummary {
    period: {
        date: string;
        timeZone: string;
        start: string;
        end: string;
    };

    scope: {
        type: 'ALL_STORES' | 'STORE';
        storeId: number | null;
    };

    metrics: {
        totalSales: string;
        totalTransactions: number;
        totalProducts: number;
        totalCustomers: number;
    };
}

export interface DashboardApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    meta?: Record<string, unknown>;
}