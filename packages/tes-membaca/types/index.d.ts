// Public types of @chalidade/tes-membaca. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare function countWords(text: string): number;
/** Words per minute for a passage read in `ms` milliseconds. */
export declare function wpm(words: number, ms: number): number;
/** Effective speed: WPM scaled by the share of correct answers. */
export declare function effectiveWpm(speed: number, correct: number, total: number): number;
export type Band = 'slow' | 'average' | 'good' | 'fast';
/** Rough bands for adults reading non-fiction (about 240 wpm on average). */
export declare function band(effective: number): Band;
/** A reading time under this is skimming, not reading (about 900 wpm). */
export declare function tooFast(speed: number): boolean;

export type Level = 'easy' | 'medium' | 'hard';
export interface Question {
    q: string;
    o: [string, string, string];
    a: number;
}
export interface Passage {
    title: string;
    text: string;
    questions: Question[];
}
/** The built-in passages by language and level; `a` is the index of the right option. */
export declare const PASSAGES: Record<'id' | 'en', Record<Level, Passage>>;
