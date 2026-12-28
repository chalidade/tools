// Public types of @chalidade/kraepelin. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface ColumnResult {
    /** Sums answered in this column. */
    answered: number;
    wrong: number;
}
export interface Summary {
    /** Mean sums per column (kecepatan / panker). */
    speed: number;
    /** Total wrong answers and share of all answers (ketelitian / tianker). */
    wrong: number;
    wrongRate: number;
    /** Mean absolute difference between neighbouring columns (keajegan / janker); lower is steadier. */
    steadiness: number;
    /** Highest minus lowest column. */
    range: number;
    /** Slope of a straight line through the counts, sums per column (ketahanan / hanker); ≥ 0 means you held up. */
    trend: number;
    total: number;
}
/** `count` random digits 0–9. */
export declare function digits(count: number): number[];
export declare function summarize(cols: ColumnResult[]): Summary;
