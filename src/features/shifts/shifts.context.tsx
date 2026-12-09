
import {
    createContext,
    useCallback,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import { shiftsService } from './shifts.service';
import type {
    CloseShiftRequest,
    OpenShiftRequest,
    Shift,
} from './shifts.types';

interface ShiftContextValue {
    currentShift: Shift | null;
    isLoading: boolean;
    error: string | null;
    refreshCurrent: () => Promise<void>;
    openShift: (payload: OpenShiftRequest) => Promise<Shift>;
    closeShift: (
        id: number,
        payload: CloseShiftRequest,
    ) => Promise<Shift>;
}

export const ShiftContext = createContext<ShiftContextValue | undefined>(
    undefined,
);

interface ShiftProviderProps {
    children: ReactNode;
}

function getErrorMessage(error: unknown): string {
    if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error
    ) {
        const response = error.response;

        if (
            typeof response === 'object' &&
            response !== null &&
            'data' in response
        ) {
            const data = response.data;

            if (
                typeof data === 'object' &&
                data !== null &&
                'message' in data &&
                typeof data.message === 'string'
            ) {
                return data.message;
            }
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Terjadi kesalahan pada Shift Management.';
}

export function ShiftProvider({ children }: ShiftProviderProps) {
    const [currentShift, setCurrentShift] = useState<Shift | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshCurrent = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const shift = await shiftsService.getCurrent();
            setCurrentShift(shift);
        } catch (err) {
            setCurrentShift(null);
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, []);

    const openShift = useCallback(
        async (payload: OpenShiftRequest): Promise<Shift> => {
            setError(null);

            try {
                const shift = await shiftsService.open(payload);
                setCurrentShift(shift);

                return shift;
            } catch (err) {
                setError(getErrorMessage(err));
                throw err;
            }
        },
        [],
    );

    const closeShift = useCallback(
        async (
            id: number,
            payload: CloseShiftRequest,
        ): Promise<Shift> => {
            setError(null);

            try {
                const shift = await shiftsService.close(id, payload);

                setCurrentShift(null);

                return shift;
            } catch (err) {
                setError(getErrorMessage(err));
                throw err;
            }
        },
        [],
    );

    useEffect(() => {
        void refreshCurrent();
    }, [refreshCurrent]);

    return (
        <ShiftContext.Provider
            value={{
                currentShift,
                isLoading,
                error,
                refreshCurrent,
                openShift,
                closeShift,
            }}
        >
            {children}
        </ShiftContext.Provider>
    );
}
