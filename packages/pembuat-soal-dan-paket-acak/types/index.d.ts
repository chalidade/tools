// Public types of @chalidade/pembuat-soal-dan-paket-acak. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Question {
    text: string;
    options: string[];
    /** index into options, -1 for essays */
    answer: number;
}
/** Reads "1. question" lines, each followed by "A. option" lines; * marks the right option. */
export declare function parseBank(src: string): Question[];
/** Mulberry32 — small seeded PRNG so a package can be regenerated identically. */
export declare function rng(seed: number): () => number;
/** A 32-bit seed from text (FNV-1a). */
export declare function hash(s: string): number;
/** One shuffled version: multiple choice first, then essays. The same seed gives the same version. */
export declare function makePackage(bank: Question[], seed: number, shuffleQ: boolean, shuffleO: boolean): Question[];
export declare const LETTERS = "ABCDE";
