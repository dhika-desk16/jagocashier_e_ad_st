
export type DecimalValue =
    | number

    | string

    | {
        s: number;
        e: number;
        d: number[];
    };