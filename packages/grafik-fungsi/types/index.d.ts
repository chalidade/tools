// Public types of @chalidade/grafik-fungsi. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** The formula could not be read; `message` is the part at fault. */
export declare class FnError extends Error {
}
export type F = (x: number) => number;
/** "2x^2 - 3 sin(x)" → a function of x. Throws FnError. */
export declare function compile(src: string): F;
/** Zeros of f on [a, b]: sign changes on a fine grid, refined by bisection; jumps (tan at π/2) and stretches where f is 0 throughout are skipped. */
export declare function zeros(f: F, a: number, b: number, steps?: number): number[];
/** Local minima/maxima: sign changes of the slope. */
export declare function extrema(f: F, a: number, b: number, steps?: number): {
    x: number;
    y: number;
    max: boolean;
}[];
/** A "nice" grid step (1, 2, 5 × 10ⁿ) for a span covering about `target` lines. */
export declare function niceStep(span: number, target?: number): number;
