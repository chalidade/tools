// Public types of @chalidade/pesangon. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** UU 27/2026 (Pasal 231–250) — kept in one file so it is easy to update when the rules change. */
export declare const RULES_AS_OF = "2026-12-25";
export declare const RULES_SOURCE = "UU 27/2026";
/** Pasal 232 ayat (2): uang pesangon, in months of wage by whole years of service. [minYears, months] */
export declare const PESANGON_TABLE: [number, number][];
/** Pasal 232 ayat (3): uang penghargaan masa kerja. Below 3 years there is none. */
export declare const UPMK_TABLE: [number, number][];
/** Leave not yet taken is paid at wage / this divisor per day (common practice; the law sets no divisor). */
export declare const LEAVE_DIVISOR = 25;
export interface Reason {
    id: string;
    label: [string, string];
    pasal: string;
    /** × the pesangon table value */
    pesangon: number;
    /** × the UPMK table value */
    upmk: number;
    /** Uang pisah, in months of wage: the legal minimum when the company sets none */
    pisah?: number;
    note?: [string, string];
}
/** Termination before this date still follows PP 35/2021, whose multipliers differ. */
export declare const RULES_SINCE = "2026-10-28";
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
    /** Uang pisah (minimum) */
    pisah: number;
    leave: number;
    other: number;
    total: number;
}
/** wage = monthly wage (basic + fixed allowances). */
export declare function severance(wage: number, serviceMonths: number, r: Reason, leaveDays: number, other: number): Severance;
