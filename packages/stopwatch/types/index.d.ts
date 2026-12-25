// Public types of @chalidade/stopwatch. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Watch {
    /** Date.now() when it last started, or null while paused. */
    startedAt: number | null;
    /** Time banked before the last start. */
    banked: number;
    /** Elapsed totals at each lap press. */
    laps: number[];
}
export declare const NEW_WATCH: Watch;
export declare const elapsed: (w: Watch, now: number) => number;
export declare const startWatch: (w: Watch, now: number) => Watch;
export declare const pauseWatch: (w: Watch, now: number) => Watch;
export declare const lapWatch: (w: Watch, now: number) => Watch;
/** Split times, plus which lap was fastest and slowest (when there are 3 or more). */
export declare function splits(laps: number[]): {
    s: number[];
    best: number;
    worst: number;
};
export interface Countdown {
    id: string;
    label: string;
    /** Total length in ms. */
    total: number;
    /** Date.now() at which it ends while running; null while paused. */
    endsAt: number | null;
    /** Time left while paused. */
    left: number;
    /** Set once it has rung, so it rings only once. */
    rang: boolean;
}
export declare const remaining: (c: Countdown, now: number) => number;
export declare function newCountdown(total: number, label: string): Countdown;
export declare const runCountdown: (c: Countdown, now: number) => Countdown;
export declare const pauseCountdown: (c: Countdown, now: number) => Countdown;
export declare const resetCountdown: (c: Countdown) => Countdown;
export declare const addTime: (c: Countdown, ms: number) => Countdown;
/** "1:30" → 90 000 ms, "90" → 90 min, "1:02:03" → h:m:s. */
export declare function parseDuration(s: string): number | null;
