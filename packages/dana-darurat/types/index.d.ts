// Public types of @chalidade/dana-darurat. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Status = 'single' | 'married' | 'kids';
/** Months of expenses commonly advised by Indonesian financial planners. */
export declare const EMERGENCY_MONTHS: Record<Status, [number, number]>;
/** Months until `saved` (plus `monthly` deposits growing at `ratePct` a year) reaches `target`; null if never within 100 years. */
export declare function monthsToReach(target: number, saved: number, monthly: number, ratePct: number): number | null;
export interface PensionInput {
    age: number;
    retireAge: number;
    untilAge: number;
    /** Monthly spending in today's money. */
    expense: number;
    inflationPct: number;
    /** Yearly return while saving. */
    growPct: number;
    /** Yearly return after retiring (usually safer, lower). */
    payoutPct: number;
    saved: number;
}
export interface Pension {
    years: number;
    expenseAtRetire: number;
    fund: number;
    monthly: number;
    /** What today's savings alone grow to by retirement. */
    savedGrows: number;
}
export declare function pension(p: PensionInput): Pension | null;
