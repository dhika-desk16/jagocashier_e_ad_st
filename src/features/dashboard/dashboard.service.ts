import { api } from '@/lib/api';

import type {
    DashboardApiResponse,
    DashboardSummary,
} from './dashboard.types';

export const dashboardService = {
    async getSummary(): Promise<DashboardSummary> {
        const response = await api.get<
            DashboardApiResponse<DashboardSummary>
        >('/dashboard/summary');

        return response.data.data;
    },
};