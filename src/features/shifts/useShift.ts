
import { useContext } from 'react';

import { ShiftContext } from './shifts.context';

export function useShift() {
    const context = useContext(ShiftContext);

    if (!context) {
        throw new Error(
            'useShift harus digunakan di dalam ShiftProvider.',
        );
    }

    return context;
}
