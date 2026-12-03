// Public types of @chalidade/tabungan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export { parseNumber as num } from '@/tools/persen/percent';
export declare const MAX_YEARS = 100;
export declare const TAX_RATE = 0.2;
export interface Params {
    initial: number;
    monthly: number;
    ratePct: number;
    years: number;
    freq: number;
    tax: boolean;
}
export interface YearRow {
    year: number;
    deposited: number;
    interest: number;
    balance: number;
}
export interface Result {
    rows: YearRow[];
    deposited: number;
    interest: number;
    balance: number;
}
/** Growth factor of one month. */
export declare function monthlyFactor(ratePct: number, freq: number, tax: boolean): number;
export declare function project(p: Params): Result | null;
/** Monthly deposit needed so `initial` grows to `target` in `years`; null if impossible input, 0 if already enough. */
export declare function monthlyForTarget(target: number, initial: number, ratePct: number, years: number, freq: number, tax: boolean): number | null;
