// Public types of @chalidade/lembar-kerja-matematika-acak. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Op = '+' | '-' | '×' | ':';
export interface Settings {
    ops: Op[];
    /** Largest operand for + and −. */
    addMax: number;
    /** Largest factor for × and the divisor/quotient for :. */
    mulA: number;
    mulB: number;
    /** Allow a negative result for −. */
    negative: boolean;
    /** Sometimes hide an operand instead of the answer (□ + 3 = 7). */
    missing: boolean;
    count: number;
}
export interface Problem {
    a: number;
    b: number;
    op: Op;
    c: number;
    /** Which part is blank: 0 = a, 1 = b, 2 = answer. */
    blank: 0 | 1 | 2;
}
export declare const LEVELS: {
    id: string;
    label: [string, string];
    s: Omit<Settings, 'count' | 'missing'>;
}[];
/** Problems for a set code; the same settings and code always give the same ones. */
export declare function generate(s: Settings, seed: string): Problem[];
/** The problem as text; `divide` is the division sign to print. */
export declare function show(p: Problem, withAnswer?: boolean, divide?: string): string;
/** The number that goes in the blank. */
export declare const answer: (p: Problem) => number;
