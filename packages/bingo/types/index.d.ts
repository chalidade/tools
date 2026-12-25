// Public types of @chalidade/bingo. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const FREE = "";
/** 75-ball card: five columns B I N G O of 1–15, 16–30, … ; the middle is free. Returned row by row. */
export declare function numberCard(): string[][];
/** Card from the host's own words (needs at least 24; the middle is free). */
export declare function wordCard(words: string[]): string[][];
export declare function cards(count: number, words: string[] | null): string[][][];
/** The number as the caller says it: 7 → "B7", 75 → "O75". */
export declare function ballLabel(n: number): string;
