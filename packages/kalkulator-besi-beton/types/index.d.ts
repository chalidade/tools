// Public types of @chalidade/kalkulator-besi-beton. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const DIAMETERS: readonly [6, 8, 10, 12, 13, 16, 19, 22, 25, 29, 32];
export declare const STOCK_LENGTH = 12;
/** Weight of one metre of bar, for a diameter in mm. */
export declare const kgPerM: (d: number) => number;
export interface Bar {
    pieces: number[];
    /** Left over, in metres. */
    waste: number;
}
/**
 * First-fit decreasing: longest pieces first, each into the first 12 m bar
 * that still has room (with a saw cut of `kerf` m per piece). Good enough for
 * a site list and never worse than 11/9 of the optimum + 1 bar.
 */
export declare function cutPlan(pieces: number[], stock?: number, kerf?: number): {
    bars: Bar[];
    tooLong: number;
};
