// Public types of @chalidade/pre-test-dan-post-test. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Scores {
    name: string;
    pre: number;
    post: number;
}
/** "Andi⇥55⇥80" lines (tab, semicolon or comma between columns); other lines are skipped. */
export declare function parseScores(text: string): Scores[];
/** Hake's normalized gain, or null when the pre-test already was the maximum. */
export declare const nGain: (pre: number, post: number, max: number) => number | null;
export declare const gainBand: (g: number) => "high" | "medium" | "low";
export interface Evaluation {
    meanPre: number;
    meanPost: number;
    /** N-gain of the group, from its means. */
    g: number | null;
    improved: number;
    passedPre: number;
    passedPost: number;
    /** Paired t-test; null with fewer than two rows or no spread. */
    t: {
        t: number;
        df: number;
        p: number;
    } | null;
}
export declare function evaluate(rows: Scores[], max: number, pass: number): Evaluation;
