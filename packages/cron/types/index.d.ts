// Public types of @chalidade/cron. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Field {
    name: 'second' | 'minute' | 'hour' | 'dom' | 'month' | 'dow';
    min: number;
    max: number;
    names?: string[];
}
export declare class CronError extends Error {
    /** Which field is wrong (0 = minute, or seconds in a 6-field expression), -1 for the whole expression. */
    readonly field: number;
    constructor(message: string, field: number);
}
export interface Parsed {
    /** The text of each field, seconds first ("0" when the expression has 5 fields). */
    parts: string[];
    sets: Set<number>[];
    hasSeconds: boolean;
    /** Day of month and day of week both restricted: either one matching is enough (classic cron). */
    domOrDow: boolean;
}
export declare function parseCron(expression: string): Parsed;
/** The next `count` times the schedule fires after `from`, in the device's time zone. */
export declare function nextRuns(p: Parsed, from: Date, count?: number): Date[];
/** The whole schedule as one sentence. */
export declare function describe(p: Parsed): string;
