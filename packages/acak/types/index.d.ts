// Public types of @chalidade/acak. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Uniform integer in [min, max] (inclusive). Ranges up to 2^32 values. */
export declare function between(min: number, max: number): number;
/**
 * `count` integers in [min, max]. With `unique`, no repeats (fails with null
 * when the range is too small).
 */
export declare function numbers(min: number, max: number, count: number, unique: boolean): number[] | null;
/** `count` distinct items from a list (or with repeats). */
export declare function pickFrom<T>(list: T[], count: number, unique: boolean): T[];

/** Uniform integer in [0, n) from crypto.getRandomValues, without modulo bias. */
export declare function randomInt(n: number): number;

/** Fisher–Yates with crypto randomness. */
export declare function shuffle<T>(list: T[]): T[];
