// Public types of @chalidade/kpr. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface MortgageInput {
    /** Property price. */
    price: number;
    /** Down payment, percent of the price (0–100). */
    downPct: number;
    /** Term in years. */
    years: number;
    /** Fixed rate per year, percent. */
    fixedRate: number;
    /** Years at the fixed rate (0 = floating from the start). */
    fixedYears: number;
    /** Floating rate per year, percent, after the fixed years. */
    floatRate: number;
}
export interface Row {
    month: number;
    rate: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
}
export interface YearRow {
    year: number;
    paid: number;
    principal: number;
    interest: number;
    balance: number;
}
export interface Mortgage {
    down: number;
    loan: number;
    rows: Row[];
    years: YearRow[];
    /** Instalment during the fixed years (or the only one, if never floating). */
    fixedPayment: number;
    /** Instalment once floating; null when the fixed rate lasts the whole term. */
    floatPayment: number | null;
    totalInterest: number;
    totalPaid: number;
}
export declare const MAX_YEARS = 40;
export declare function buildMortgage(input: MortgageInput): Mortgage | null;
/**
 * The highest price whose instalment stays within `share` of a monthly income,
 * at the fixed rate (banks check affordability against the first instalment).
 */
export declare function maxPrice(income: number, share: number, input: Omit<MortgageInput, 'price'>): number;
/** Plain CSV (comma separated, dot decimals), one row per month. */
export declare function mortgageCsv(rows: Row[]): string;
