// Public types of @chalidade/cek-perangkat. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Verdict = 'pass' | 'fail' | 'skip' | undefined;
export interface SummaryRow {
    label: string;
    verdict: Verdict;
}
export interface SummaryLabels {
    title: string;
    pass: string;
    fail: string;
    skip: string;
    pending: string;
}
/** Plain-text summary of the checklist, ready to paste into a chat or a listing. */
export declare function buildSummary(rows: SummaryRow[], info: [string, string][], l: SummaryLabels): string;
/** Names of the keys a keyboard test lights up, e.g. "KeyA" → "A", "ArrowUp" → "↑". */
export declare function keyLabel(code: string): string;
/** Fraction of touch-grid cells that were touched, 0..1. */
export declare function coverage(touched: ReadonlySet<number>, total: number): number;
/** Which grid cell a point falls in (row-major), clamped to the grid. */
export declare function cellAt(x: number, y: number, w: number, h: number, cols: number, rows: number): number;
