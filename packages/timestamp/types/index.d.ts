// Public types of @chalidade/timestamp. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const ZONES: {
    zone: string;
    label: string;
}[];
/** Epoch in seconds, milliseconds, microseconds or nanoseconds (by digit count), or any date text Date can read. */
export declare function parseInput(raw: string): {
    date: Date;
    unit?: string;
} | null;
export declare function relative(date: Date, now: number): string;
export declare const inZone: (date: Date, timeZone: string) => string;
/** The wall-clock fields of a date in a zone, for the date-to-epoch input. */
export declare function wallClock(date: Date, timeZone: string): string;
/** A wall-clock time in a zone → the instant it names. */
export declare function fromWallClock(value: string, timeZone: string): Date | null;
