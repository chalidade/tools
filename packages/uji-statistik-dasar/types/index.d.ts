// Public types of @chalidade/uji-statistik-dasar. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Numbers from pasted text (spaces, tabs, newlines, semicolons; comma decimals ok). */
export declare function parseNumbers(s: string): number[];

export interface TResult {
    t: number;
    df: number;
    /** Two-tailed. */
    p: number;
    /** Difference of the means. */
    diff: number;
    /** Cohen's d. */
    d: number;
}
/** One-sample t-test against `mu`; null with fewer than 2 values. */
export declare function oneSample(x: number[], mu: number): TResult | null;
/** Paired t-test on x − y, pair by pair. */
export declare function paired(x: number[], y: number[]): TResult | null;
/** Independent t-test, pooled and Welch, with Levene's test (mean-centred) to choose between them. */
export declare function independent(x: number[], y: number[]): {
    pooled: TResult;
    welch: TResult;
    levene: {
        f: number;
        p: number;
    };
} | null;
/** Chi-square test of independence on a table of counts; null below 2 × 2. */
export declare function chiSquare(table: number[][]): {
    chi: number;
    df: number;
    p: number;
    expected: number[][];
    rs: number[];
    cs: number[];
    n: number;
    cramer: number;
    smallShare: number;
    yates: {
        chi: number;
        p: number;
    } | null;
} | null;
/** Pearson and Spearman with p-values, and the least-squares line; null below 3 pairs. */
export declare function correlation(x: number[], y: number[]): {
    n: number;
    pearson: {
        r: number;
        t: number;
        p: number;
    };
    spearman: {
        r: number;
        t: number;
        p: number;
    };
    slope: number;
    intercept: number;
    r2: number;
} | null;
/** Rough interpretation of |r| (Sugiyono's bands, common in Indonesian theses), as [Indonesian, English]. */
export declare function strength(r: number): [string, string];
