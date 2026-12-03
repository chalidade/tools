// Public types of @chalidade/pesangon. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** PP 35/2021 (Pasal 40–57) — kept in one file so it is easy to update when the rules change. */
export declare const RULES_AS_OF = "2021-02-02";
export declare const RULES_SOURCE = "PP 35/2021";
/** Pasal 40 ayat (2): uang pesangon, in months of wage by whole years of service. [minYears, months] */
export declare const PESANGON_TABLE: [number, number][];
/** Pasal 40 ayat (3): uang penghargaan masa kerja. Below 3 years there is none. */
export declare const UPMK_TABLE: [number, number][];
/** Leave not yet taken is paid at wage / this divisor per day (common practice; the regulation sets no divisor). */
export declare const LEAVE_DIVISOR = 25;
export interface Reason {
    id: string;
    label: [string, string];
    pasal: string;
    /** × the pesangon table value */
    pesangon: number;
    /** × the UPMK table value */
    upmk: number;
    /** false: only uang penggantian hak (and nothing else) */
    note?: [string, string];
}
export declare const REASONS: Reason[];

/** Whole years of service from total months. */
export declare const wholeYears: (months: number) => number;
export declare const pesangonMonths: (years: number) => number;
export declare const upmkMonths: (years: number) => number;
export interface Severance {
    years: number;
    pesangonBase: number;
    upmkBase: number;
    pesangon: number;
    upmk: number;
    leave: number;
    other: number;
    total: number;
}
/** wage = monthly wage (basic + fixed allowances). */
export declare function severance(wage: number, serviceMonths: number, r: Reason, leaveDays: number, other: number): Severance;
