// Public types of @chalidade/diagram-pareto. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Bar {
    label: string;
    value: number;
    share: number;
    cum: number;
    /** Inside the "vital few" (cumulative share up to and including the bar that crosses the cut-off). */
    vital: boolean;
}
/** Sorted bars with share and cumulative %, "Lain-lain"/"Other" kept last as Pareto charts do. */
export declare function pareto(items: {
    label: string;
    value: number;
}[], cutoff?: number, otherNames?: string[]): Bar[];
/** "Gores 23", "Gores;23", "Gores\t23" lines → items (same labels added up). */
export declare function parseLines(text: string): {
    label: string;
    value: number;
}[];
