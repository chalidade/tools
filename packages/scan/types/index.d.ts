// Public types of @chalidade/scan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Pt {
    x: number;
    y: number;
}
/** Corners in the order top-left, top-right, bottom-right, bottom-left. */
export type Quad = [Pt, Pt, Pt, Pt];
export interface Rgba {
    data: Uint8ClampedArray;
    width: number;
    height: number;
}
/** Solves A·x = b by Gauss–Jordan elimination with partial pivoting. */
export declare function solveLinear(a: number[][], b: number[]): number[];
/** The 3×3 homography (h33 = 1, row-major) that sends each `from[i]` to `to[i]`. */
export declare function homography(from: Pt[], to: Pt[]): number[];
export declare function applyH(h: number[], p: Pt): Pt;
/** Output size for a straightened quad: average opposite sides, longest side capped at `maxSide`. */
export declare function outputSize(q: Quad, maxSide: number): {
    width: number;
    height: number;
};
/** Resamples the quad of `src` into a `width`×`height` rectangle (bilinear). */
export declare function warpQuad(src: Rgba, q: Quad, width: number, height: number): Rgba;
export declare const defaultQuad: (w: number, h: number, inset?: number) => Quad;
/** Quad area (shoelace). */
export declare function quadArea(q: Quad): number;
/** True when the four points form a convex quad (so the warp is well defined). */
export declare function isConvex(q: Quad): boolean;
/**
 * A first guess at where the paper is: the largest blob that is lighter (or,
 * failing that, darker) than its surroundings, reduced to its four extreme
 * corners. Returns null when nothing paper-like stands out, and the caller
 * falls back to a slightly inset rectangle. Corners are in `src` pixels.
 */
export declare function detectDocument(src: Rgba): Quad | null;
export type ScanMode = 'color' | 'gray' | 'bw';
/** Applies a scan look in place: stretched colours, grey, or crisp black-and-white. */
export declare function applyScanMode(img: Rgba, mode: ScanMode): void;
