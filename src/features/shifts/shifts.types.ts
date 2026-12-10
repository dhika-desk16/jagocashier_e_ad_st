
import type { DecimalValue } from '@/types/decimal.types';


export type { DecimalValue } from '@/types/decimal.types';


export type ShiftStatus = 'OPEN' | 'CLOSED';

export interface Shift {
    id: number;
    storeId: number;
    userId: number;
    openingCash: DecimalValue;
    closingCash: DecimalValue | null;
    expectedCash: DecimalValue | null;
    variance: DecimalValue | null;
    openedAt: string;
    closedAt: string | null;
    status: ShiftStatus;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface OpenShiftRequest {
    storeId: number;
    openingCash: number;
}

export interface CloseShiftRequest {
    closingCash: number;
    expectedCash: number;
}

export interface ShiftApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export type CurrentShiftResponse = Shift | null;