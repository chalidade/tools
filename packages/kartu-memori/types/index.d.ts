// Public types of @chalidade/kartu-memori. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Size {
    cols: number;
    rows: number;
}
/** Sizes that make an even number of cards. */
export declare const SIZES: Size[];
export declare const pairsOf: (s: Size) => number;
/** Two cards per face, shuffled. `faces` are cycled if fewer than `pairs` are given. */
export declare function buildDeck(faces: number, pairs: number, rand?: () => number): number[];
export interface Best {
    moves: number;
    seconds: number;
}
/** A result beats the record with fewer moves, or the same moves in less time. */
export declare const isBetter: (a: Best, b: Best | undefined) => boolean;
