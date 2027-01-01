// Public types of @chalidade/uji-validitas-dan-reliabilitas. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Critical Pearson r (two-tailed) for n pairs — the "r tabel". */
export declare function rCrit(alpha: number, n: number): number;
/** A grid of numbers from pasted Excel cells (rows × columns; cells with spaces stay whole); a non-numeric first row is taken as the header. */
export declare function parseGrid(s: string): {
    head: string[] | null;
    rows: number[][];
};

/** Cronbach's alpha; one row per respondent, one column per item. */
export declare function cronbach(rows: number[][]): number;
export interface ItemResult {
    /** Correlation with the total score. */
    r: number;
    /** Correlation with the total of the other items. */
    corrected: number;
    alphaIfDeleted: number;
    mean: number;
    /** r above the critical r. */
    valid: boolean;
}
/** Every item against the two-tailed critical r at `alpha`, plus Cronbach's alpha (all items, valid items only). */
export declare function analyse(rows: number[][], alpha?: number): {
    n: number;
    k: number;
    rTable: number;
    items: ItemResult[];
    alpha: number;
    validAlpha: number;
};
/** What an alpha value means, as [Indonesian, English]. */
export declare function alphaLabel(a: number): [string, string];
