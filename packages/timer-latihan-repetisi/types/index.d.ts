// Public types of @chalidade/timer-latihan-repetisi. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Phase {
    kind: 'ready' | 'hold' | 'relax' | 'rest' | 'done';
    set: number;
    rep: number;
    /** Seconds. */
    len: number;
}
/** Get ready (5 s), then every rep (hold, relax between reps) and the rest between sets. Times in seconds. */
export declare function plan(sets: number, reps: number, hold: number, relax: number, rest: number): Phase[];
/** Length of the whole workout in seconds. */
export declare const totalSeconds: (phases: Phase[]) => number;
