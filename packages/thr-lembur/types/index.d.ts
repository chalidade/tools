// Public types of @chalidade/thr-lembur. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const RULES_AS_OF = "2026-12-22";
export declare const RULES_SOURCE = "Permenaker 6/2016, UU 27/2026, PP 35/2021";
/** Divisor turning monthly wage into hourly wage (PP 35/2021 art. 31 ayat 3). */
export declare const HOURLY_DIVISOR = 173;
/** Minimum service (whole months) to be entitled to THR. */
export declare const THR_MIN_MONTHS = 1;
/** Months of service from which THR is one full month's wage. */
export declare const THR_FULL_MONTHS = 12;
/** A tier: this many hours at this multiple of the hourly wage. `hours` Infinity = the rest. */
export interface Tier {
    hours: number;
    mult: number;
}
export type DayType = 'weekday' | 'holiday' | 'holidayShort';
/**
 * Overtime multipliers per day type and working week.
 * weekday: 1st hour 1.5×, then 2× (both week patterns).
 * holiday (rest day / public holiday): 5-day week 8h×2, 9th ×3, 10th+ ×4;
 *   6-day week 7h×2, 8th ×3, 9th+ ×4.
 * holidayShort: a 6-day-week holiday on the 5-hour short day: 5h×2, 6th ×3, 7th+ ×4.
 */
export declare function tiers(day: DayType, weekDays: 5 | 6): Tier[];
/** Legal limits, shown as a hint only. */
export declare const MAX_OVERTIME_PER_DAY = 4;
export declare const MAX_OVERTIME_PER_WEEK = 18;

export interface ThrResult {
    amount: number;
    /** Share of a full month's wage: 1 for 12+ months, months/12 otherwise, 0 below the minimum. */
    fraction: number;
    prorated: boolean;
}
/** THR: full for ≥12 months of service, else months/12 × wage, none under 1 month. */
export declare function thr(wage: number, months: number): ThrResult;
export declare const hourlyWage: (monthly: number) => number;
export interface Step {
    hours: number;
    mult: number;
    pay: number;
}
/** Overtime for one day of `hours` (may be fractional), broken down per tier. */
export declare function overtimeDay(monthly: number, day: DayType, weekDays: 5 | 6, hours: number): {
    steps: Step[];
    pay: number;
};
