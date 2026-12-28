// Public types of @chalidade/jadwal-perawatan-preventif. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Unit = 'day' | 'week' | 'month';
/** A local date as YYYY-MM-DD. */
export declare const iso: (d: Date) => string;
/** The next due date after `last` (YYYY-MM-DD), or null. Months keep the day, cut to the month's length. */
export declare function nextDue(last: string, every: number, unit: Unit): Date | null;
/** Does a repeating task fall due in the month that starts at `month`? */
export declare function dueInMonth(last: string, every: number, unit: Unit, month: Date): boolean;
