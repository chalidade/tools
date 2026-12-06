// Public types of @chalidade/watermark-ktp. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** "Hanya untuk <tujuan> · 10 November 2026" — the date is optional. */
export declare function watermarkText(purpose: string, date: string | null, prefix: string): string;
/**
 * Centres of text tiles that cover a w×h image once the whole tile grid is
 * rotated by `angle` (radians) around the image centre. The grid is laid out
 * in the rotated frame, covering the image's bounding circle; odd rows are
 * shifted half a step so the pattern does not look like columns.
 */
export declare function tileCenters(w: number, h: number, tileW: number, tileH: number, gapX: number, gapY: number): {
    x: number;
    y: number;
}[];
export declare const ID_MARK_COLORS: {
    readonly gray: "128,128,128";
    readonly black: "0,0,0";
    readonly white: "255,255,255";
    readonly red: "220,38,38";
};
export type IdMarkColor = keyof typeof ID_MARK_COLORS;
export interface IdMarkOptions {
    text: string;
    /** Font size, % of the picture's shorter side. */
    size: number;
    /** Degrees. */
    angle: number;
    /** 0–100. */
    opacity: number;
    /** 0–100. */
    spacing: number;
    color: IdMarkColor;
}
/**
 * Draws `img` at `scale` onto `canvas` (resized to fit) and covers it with the
 * repeated diagonal `o.text`. Colours other than gray get a thin contrasting
 * outline so the text stays readable on both light and dark parts.
 */
export declare function drawIdWatermark(canvas: HTMLCanvasElement | OffscreenCanvas, img: {
    source: CanvasImageSource;
    width: number;
    height: number;
}, scale: number, o: IdMarkOptions): void;
