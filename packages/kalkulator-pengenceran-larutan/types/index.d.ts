// Public types of @chalidade/kalkulator-pengenceran-larutan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Dilution {
    /** Stock concentration. */
    c1: number;
    /** Stock volume to take. */
    v1: number;
    /** Target concentration, in the unit of c1. */
    c2: number;
    /** Final volume, in the unit of v1. */
    v2: number;
}
/** C1·V1 = C2·V2: give three of the four, get all four; null unless exactly three are above zero. */
export declare function solveDilution(known: Partial<Dilution>): Dilution | null;
/** Tubes of a serial dilution: `factor` 10 is 1:10 per step; volumes in the unit of `finalVol`. */
export declare function serial(c0: number, factor: number, steps: number, finalVol: number): {
    tube: number;
    conc: number;
    total: number;
    transfer: number;
    diluent: number;
}[];
/** Grams of solute for a percent w/v solution (g per 100 mL). */
export declare const soluteGrams: (percent: number, ml: number) => number;
