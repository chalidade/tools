// Public types of @chalidade/hitung-mundur. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface CountEvent {
    id: string;
    name: string;
    /** Local date-time, `YYYY-MM-DDTHH:mm`. */
    at: string;
}
export interface Remaining {
    past: boolean;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    /** Total milliseconds, absolute. */
    ms: number;
}
/** Parses `YYYY-MM-DDTHH:mm` as a local time; null if malformed or impossible (e.g. 31 Feb). */
export declare function parseAt(at: string): Date | null;
export declare function formatAt(d: Date): string;
export declare function remaining(target: Date, now: Date): Remaining;
/** Next 1 January 00:00 after `now`. */
export declare function nextNewYear(now: Date): Date;
/** Next anniversary (month 1–12, day) of a birthday-like date, today counts until its end. */
export declare function nextYearly(month: number, day: number, now: Date): Date;
/** The next occurrence of an Islamic holiday (by Hijri month/day) at 00:00 local. */
export declare function nextIslamic(month: number, day: number, now: Date): Date | null;
/** Event data lives in the address: `?n=<name>&at=<YYYY-MM-DDTHH:mm>`. */
export declare function shareQuery(e: Pick<CountEvent, 'name' | 'at'>): string;
export declare function readShared(q: URLSearchParams): {
    name: string;
    at: string;
} | null;
