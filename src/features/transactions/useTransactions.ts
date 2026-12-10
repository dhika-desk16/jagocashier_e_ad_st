
import { useContext } from 'react';

import { TransactionsContext } from './transactions.context';

export function useTransactions() {
    const context = useContext(TransactionsContext);

    if (!context) {
        throw new Error(
            'useTransactions harus digunakan di dalam TransactionsProvider.',
        );
    }

    return context;
}
