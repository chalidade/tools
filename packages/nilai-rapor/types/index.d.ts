// Public types of @chalidade/nilai-rapor. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Scores from "80 75 87,5", "80; 75" or "80, 75". A comma between digits is a decimal comma. */
export declare function parseScores(s: string): number[];
export declare const mean: (xs: number[]) => number;
export interface Part {
    name: string;
    weight: number;
    scores: number[];
}
/** Weighted average over the parts that have scores; weights are renormalised over those. */
export declare function weighted(parts: Part[]): number | null;
/**
 * Score needed in the part `last` (usually UAS) so the weighted average reaches `target`.
 * The other parts must have scores. null when the weights don't add up.
 */
export declare function needed(parts: Part[], lastIndex: number, target: number): number | null;
