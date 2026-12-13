// Public types of @chalidade/bunga-pinjaman. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const RULES_AS_OF = "2026-12-01";
/**
 * OJK daily cap on the "manfaat ekonomi" (interest plus all fees) of online
 * lending (LPBBTI), SEOJK 19/2023, from 1 January 2026: consumptive 0.1% a
 * day, productive 0.067% a day.
 */
export declare const OJK_CAP: {
    readonly konsumtif: 0.1;
    readonly produktif: 0.067;
};
export type LoanUse = keyof typeof OJK_CAP;
export type RateBasis = 'flat' | 'effective';
export type RatePer = 'month' | 'year';
export interface MonthlyOffer {
    principal: number;
    ratePct: number;
    per: RatePer;
    basis: RateBasis;
    months: number;
    /** Fees deducted when the money is paid out (admin, provisi, insurance), rupiah. */
    upfront: number;
}
export interface Row {
    month: number;
    payment: number;
    balance: number;
}
export interface Result {
    received: number;
    payment: number;
    totalPaid: number;
    /** Everything paid beyond the money received. */
    cost: number;
    /** Effective monthly rate on the money received. */
    monthly: number;
    /** Nominal yearly rate (monthly × 12), the "APR" lenders quote. */
    apr: number;
    /** Compounded yearly rate. */
    ear: number;
    /** Cost per day relative to the principal, the measure OJK caps. */
    dailyCost: number;
    rows: Row[];
}
/** Monthly rate r at which the payments are worth `pv` today (bisection; payments are level). */
export declare function solveRate(pv: number, payment: number, n: number): number;
export declare function monthlyOffer(o: MonthlyOffer): Result | null;
export interface DailyOffer {
    principal: number;
    /** Total to repay at the end, as stated by the app. */
    repay: number;
    days: number;
    upfront: number;
}
/** A pinjol loan paid back in one go after `days`. */
export declare function dailyOffer(o: DailyOffer): Result | null;
