// Public types of @chalidade/grid-instagram. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Mode = 'grid' | 'carousel';
export type TileRatio = '1:1' | '4:5' | '3:4';
export declare const TILE_RATIOS: Record<TileRatio, [number, number]>;
export declare const TILE_WIDTH = 1080;
export interface Tile {
    /** Position in the grid (0 = top-left), row by row. */
    index: number;
    col: number;
    row: number;
    /** Source rectangle in the photo. */
    sx: number;
    sy: number;
    sw: number;
    sh: number;
    /** Output size in px. */
    w: number;
    h: number;
    /** 1 = upload first. A grid is posted last tile first, so the profile ends up in order. */
    order: number;
}
export interface Plan {
    cols: number;
    rows: number;
    tiles: Tile[];
    /** The part of the photo that is used. */
    crop: {
        sx: number;
        sy: number;
        sw: number;
        sh: number;
    };
}
/** The biggest rectangle of ratio `aspect` (w/h) inside the photo, centred and shifted by `focus` (0–1 per axis). */
export declare function coverRect(imgW: number, imgH: number, aspect: number, focusX?: number, focusY?: number): {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
};
/**
 * grid: `cols` × `rows` tiles of `ratio`; carousel: `cols` slides side by side, one row.
 * Tiles share one crop of the photo, so they join up seamlessly.
 */
export declare function planTiles(imgW: number, imgH: number, mode: Mode, cols: number, rows: number, ratio: TileRatio, focusX?: number, focusY?: number): Plan;
export declare const tileName: (base: string, t: Tile, total: number, ext: string) => string;
