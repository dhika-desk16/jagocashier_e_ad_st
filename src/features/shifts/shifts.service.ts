
import { api } from '@/lib/api';

import type {
    CloseShiftRequest,
    CurrentShiftResponse,
    OpenShiftRequest,
    Shift,
    ShiftApiResponse,
} from './shifts.types';

export const shiftsService = {

    async getAll(): Promise<Shift[]> {
        const response = await api.get<ShiftApiResponse<Shift[]>>(
            '/shifts',
        );

        return response.data.data;
    },

    async open(payload: OpenShiftRequest): Promise<Shift> {
        const response = await api.post<ShiftApiResponse<Shift>>(
            '/shifts',
            payload,
        );

        return response.data.data;
    },

    async close(
        id: number,
        payload: CloseShiftRequest,
    ): Promise<Shift> {
        const response = await api.patch<ShiftApiResponse<Shift>>(
            `/shifts/${id}/close`,
            payload,
        );

        return response.data.data;
    },
    async getCurrent(): Promise<CurrentShiftResponse> {
        const response = await api.get<ShiftApiResponse<CurrentShiftResponse>>(
            '/shifts/current',
        );

        return response.data.data;
    },
};


