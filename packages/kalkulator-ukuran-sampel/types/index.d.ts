// Public types of @chalidade/kalkulator-ukuran-sampel. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Slovin: n = N / (1 + N e²). `e` is a fraction (0.05); results are not rounded. */
export declare function slovin(N: number, e: number): number;
/** Krejcie–Morgan at confidence `conf` (0.95) and margin of error `d`. */
export declare function krejcie(N: number, conf: number, d?: number, P?: number): number;
/** Cochran (Lemeshow without `N`): `n0` before and `n` after the finite population correction. */
export declare function cochran(conf: number, e: number, p?: number, N?: number): {
    n0: number;
    n: number;
    z: number;
};
/** Sample size for estimating a mean: n = (z σ / e)², finite-corrected. */
export declare function forMean(conf: number, sigma: number, e: number, N?: number): number;
/** Proportional stratified allocation, rounded so the parts add up to n. */
export declare function allocate(n: number, sizes: number[]): number[];
