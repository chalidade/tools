// Public types of @chalidade/signature-png. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface InkOptions {
    /** 0–255 luminance: darker than this is ink. */
    threshold: number;
    /** Width of the soft edge between paper and ink, in luminance steps. */
    soft: number;
    /** Drop ink specks smaller than this many pixels. */
    minSpeck: number;
    /** Ink colour as [r, g, b]; null keeps the original colour. */
    color: [number, number, number] | null;
    /** Use the pixels' own alpha (a drawing) instead of brightness (a photo). */
    fromAlpha: boolean;
}
export declare const hexToRgb: (hex: string) => [number, number, number];
export declare const luminance: (r: number, g: number, b: number) => number;
/** Drops connected groups of visible pixels smaller than `minSize` (8-neighbour). */
export declare function removeSpecks(data: Uint8ClampedArray, width: number, height: number, minSize: number): number;
/** Rewrites `data` in place so that only the ink is left, as `color` or its own colour. */
export declare function extractInk(data: Uint8ClampedArray, width: number, height: number, o: InkOptions): void;
/** Bounding box of visible pixels, or null when the image is empty. */
export declare function inkBounds(data: Uint8ClampedArray, width: number, height: number): {
    left: number;
    top: number;
    right: number;
    bottom: number;
} | null;
