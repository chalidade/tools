// Public types of @chalidade/tes-reaksi. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const mean: (xs: number[]) => number;
export declare const median: (xs: number[]) => number;
/** A random digit string, no immediate repeats so it is easier to read aloud. */
export declare function digits(n: number, rand?: () => number): string;
/** A sequence of `n` distinct-neighbour cell indexes on a grid of `cells`. */
export declare function sequence(n: number, cells: number, rand?: () => number): number[];
/** `count` distinct cells out of `cells` (the pattern to remember). */
export declare function pattern(count: number, cells: number, rand?: () => number): number[];
/** How many of the chosen cells are right, and how many were wrong. */
export declare function gradePattern(target: number[], chosen: number[]): {
    hit: number;
    wrong: number;
    missed: number;
    perfect: boolean;
};
/** A plain-words rating for an average reaction time to a visual cue. */
export declare function rateReaction(ms: number): 'fast' | 'average' | 'slow';
