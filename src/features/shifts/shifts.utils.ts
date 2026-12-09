
import type { DecimalValue } from './shifts.types';


export function decimalToNumber(value: DecimalValue | null): number {
    if (value === null) {
        return 0;
    }

    if (typeof value === 'number') {
        return value;
    }

    if (typeof value === 'string') {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }


    const { s, e, d } = value;

    if (d.length === 0 || d.every((digit) => digit === 0)) {
        return 0;
    }


    const digits =
        String(d[0]) +
        d.slice(1).map((digit) => String(digit).padStart(7, '0')).join('');

    const decimalPosition = e + 1;

    let result: string;

    if (decimalPosition <= 0) {
        result = `0.${'0'.repeat(-decimalPosition)}${digits}`;
    } else if (decimalPosition >= digits.length) {
        result = digits + '0'.repeat(decimalPosition - digits.length);
    } else {
        result =
            digits.slice(0, decimalPosition) +
            '.' +
            digits.slice(decimalPosition);
    }

    return Number(result) * s;
}


export function formatCurrency(value: DecimalValue | null): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 2,
    }).format(decimalToNumber(value));
}
