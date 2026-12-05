// Public types of @chalidade/kolase. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type LayoutId = 'grid' | 'strip-v' | 'strip-h' | 'big';
export type Rect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** Photo counts per row for a grid: as square as possible, the last row may be shorter. */
export declare function gridRows(n: number): number[];
/** One rect per photo, inside a W×H canvas, `gap` px apart and from the edge. */
export declare function computeRects(layout: LayoutId, n: number, W: number, H: number, gap: number): Rect[];
export declare const RATIOS: {
    readonly '1:1': readonly [1080, 1080];
    readonly '4:5': readonly [1080, 1350];
    readonly '9:16': readonly [1080, 1920];
};
export type RatioId = keyof typeof RATIOS;
/** Source rect that fills a w×h cell without distortion (centre crop). */
export declare function coverCrop(srcW: number, srcH: number, w: number, h: number): {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
};
