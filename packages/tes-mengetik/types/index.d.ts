// Public types of @chalidade/tes-mengetik. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Picks `n` random words (no immediate repeats). */
export declare function pickWords(list: string[], n: number, rand?: () => number): string[];
export interface Score {
    /** Net words per minute: correct characters / 5 per minute. */
    wpm: number;
    /** Gross words per minute, mistakes included. */
    raw: number;
    accuracy: number;
    correctChars: number;
    typedChars: number;
}
/**
 * Scores the typed text against the target word by word. A word counts only
 * when typed exactly; the last, unfinished word counts for the characters
 * that already match. Spaces between correct words count as correct.
 */
export declare function score(target: string[], typed: string, seconds: number): Score;

export declare const WORDS_ID: string[];
export declare const WORDS_EN: string[];
