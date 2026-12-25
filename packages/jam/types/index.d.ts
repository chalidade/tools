// Public types of @chalidade/jam. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Alarm {
    id: string;
    time: string;
    label: string;
    /** Days it repeats, 0 = Sunday; empty = once. */
    days: number[];
    on: boolean;
    /** For one-off alarms: the YYYY-MM-DD HH:MM it last rang, so it rings once. */
    lastRang?: string;
}
export declare const stampOf: (d: Date) => string;
/** True when the alarm should ring in the minute of `d` and has not yet. */
export declare function isDue(a: Alarm, d: Date): boolean;
/** Minutes until the alarm next rings, from `d`. */
export declare function minutesUntil(a: Alarm, d: Date): number;
/** UTC offset of a zone at a moment, in minutes. */
export declare function zoneOffset(zone: string, at: Date): number;
export declare function allZones(): string[];
/** "Asia/Kuala_Lumpur" → "Kuala Lumpur" */
export declare const cityOf: (zone: string) => string;
