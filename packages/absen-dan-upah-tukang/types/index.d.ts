// Public types of @chalidade/absen-dan-upah-tukang. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** 0 absent, 0.5 half day, 1 full day. */
export type Mark = 0 | 0.5 | 1;
export interface PayInput {
    /** One mark per day. */
    marks: Mark[];
    /** Overtime hours per day. */
    overtime: number[];
    dayRate: number;
    /** Pay per overtime hour. */
    overtimeRate: number;
    /** Cash already taken in advance (kasbon). */
    advance: number;
}
export interface Pay {
    days: number;
    overtimeHours: number;
    gross: number;
    net: number;
}
export declare function pay({ marks, overtime, dayRate, overtimeRate, advance }: PayInput): Pay;
/** "2026-12-21" plus a number of days, as local calendar dates. */
export declare function addDays(date: string, days: number): string;
/** The Monday of the week `date` falls in. */
export declare function mondayOf(date: Date): string;
