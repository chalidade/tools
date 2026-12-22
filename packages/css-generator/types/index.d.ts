// Public types of @chalidade/css-generator. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** sRGB, each channel 0–255. */
export interface RGB {
    r: number;
    g: number;
    b: number;
}
/** Reads HEX (#rgb, #rrggbb, with or without #, alpha ignored), rgb(), hsl(), oklch(), or "r, g, b"; null if unreadable. */
export declare function parseColor(input: string): RGB | null;
export interface Stop {
    color: string;
    pos: number;
}
export type GradientKind = 'linear' | 'radial' | 'conic';
export declare function gradientCss(kind: GradientKind, angle: number, stops: Stop[]): string;
export interface Shadow {
    x: number;
    y: number;
    blur: number;
    spread: number;
    color: string;
    opacity: number;
    inset: boolean;
}
export declare function withAlpha(color: string, alpha: number): string;
export declare function shadowCss(list: Shadow[]): string;
/** Four horizontal and four vertical radii in % (blob) → border-radius value. */
export declare function blobRadius(h: number[], v: number[]): string;
/** Deterministic pseudo-random blob radii from a seed. */
export declare function randomBlob(seed: number): {
    h: number[];
    v: number[];
};
export declare function glassCss(blur: number, opacity: number, color: string, border: number): string;
export type Harmony = 'complementary' | 'analogous' | 'triadic' | 'split' | 'tetradic' | 'mono';
export declare function harmony(base: RGB, kind: Harmony): RGB[];
export declare function shades(base: RGB, n?: number): {
    shade: RGB;
    tint: RGB;
}[];
export declare const hex: (c: RGB) => string;
export declare function ratio(a: RGB, b: RGB): number;
/** Tailwind arbitrary-value version: spaces become underscores. */
export declare const tw: (prop: string, value: string) => string;
