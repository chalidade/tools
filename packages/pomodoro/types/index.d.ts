// Public types of @chalidade/pomodoro. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Phase = 'focus' | 'short' | 'long';
export interface Lengths {
    /** Minutes. */
    focus: number;
    short: number;
    long: number;
    /** Focus sessions before a long break. */
    every: number;
}
export declare const DEFAULT_LENGTHS: Lengths;
/** Length of a phase in milliseconds. */
export declare const lengthOf: (p: Phase, s: Lengths) => number;
/** The phase after `phase` ends; `done` counts the focus sessions finished in this cycle. */
export declare function nextPhase(phase: Phase, done: number, every: number): {
    phase: Phase;
    done: number;
};
