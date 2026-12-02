// Public types of @chalidade/kontras-warna. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const LEVELS: readonly [{
    readonly id: "AA";
    readonly size: "normal";
    readonly min: 4.5;
}, {
    readonly id: "AAA";
    readonly size: "normal";
    readonly min: 7;
}, {
    readonly id: "AA";
    readonly size: "large";
    readonly min: 3;
}, {
    readonly id: "AAA";
    readonly size: "large";
    readonly min: 4.5;
}];
/** WCAG works on 8-bit colours; round first so "#777" is judged as browsers draw it. */
export declare const rounded: (c: RGB) => RGB;
export declare const ratioOf: (a: RGB, b: RGB) => number;
/** Shown truncated, never rounded up: 4.496 must not read as passing 4.5. */
export declare const formatRatio: (r: number) => string;
/** The text colour closest in lightness to `fg` (same hue and saturation) that reaches `target` on `bg`. */
export declare function nearestPassing(fg: RGB, bg: RGB, target: number): RGB | null;

export interface RGB {
    r: number;
    g: number;
    b: number;
}
export declare const toHex: ({ r, g, b }: RGB) => string;
/** Reads HEX (#rgb, #rrggbb, with or without #, alpha ignored), rgb(), hsl(), oklch(), or "r, g, b". */
export declare function parseColor(input: string): RGB | null;
