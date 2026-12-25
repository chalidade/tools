// Public types of @chalidade/dadu. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const SIDES: readonly [4, 6, 8, 10, 12, 20];
export type Rps = 'rock' | 'paper' | 'scissors';
export declare const RPS: Rps[];
export declare const roll: (sides: number, count: number) => number[];
/** 1 = player wins, -1 = computer wins, 0 = tie. */
export declare function rpsResult(a: Rps, b: Rps): -1 | 0 | 1;
