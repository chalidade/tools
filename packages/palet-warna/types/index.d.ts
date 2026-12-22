// Public types of @chalidade/palet-warna. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** sRGB, each channel 0–255. */
export interface RGB {
    r: number;
    g: number;
    b: number;
}
/** Reads HEX (#rgb, #rrggbb, with or without #, alpha ignored), rgb(), hsl(), oklch(), or "r, g, b"; null if unreadable. */
export declare function parseColor(input: string): RGB | null;

type Lab = [number, number, number];
export declare function rgbToLab(r: number, g: number, b: number): Lab;
export declare function labToRgb([L, A, B]: Lab): RGB;
export interface Swatch {
    rgb: RGB;
    /** Share of the picture's pixels, 0–1. */
    share: number;
}
/**
 * `fixed` colours (locked by the person) take part as centres that never move,
 * so the free ones settle around them instead of duplicating them.
 */
export declare function kmeansPalette(data: Uint8ClampedArray, k: number, seed?: number, fixed?: RGB[]): Swatch[];

export declare const names: (n: number) => string[];
export declare function toCss(colors: RGB[]): string;
export declare function toTailwind(colors: RGB[]): string;
export declare function toJson(colors: RGB[]): string;
/** ASE 1.0: one RGB colour entry per swatch, names are the hex codes. */
export declare function toAse(colors: RGB[]): Blob;
