// Public types of @chalidade/pdf-n-up. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export type Layout = '2' | '4' | '8' | 'booklet';
export type Paper = 'a4' | 'f4' | 'letter';
/** Sheet sizes in points, portrait. */
export declare const PAPER: Record<Paper, {
    w: number;
    h: number;
}>;
export interface NupOptions {
    layout: Layout;
    paper: Paper;
    /** Thin outline around every page. */
    border: boolean;
}
export interface Cell {
    x: number;
    y: number;
    w: number;
    h: number;
}
/** Sheet size for the options, in points (landscape sheets are wider than tall). */
export declare function sheetSize(o: Pick<NupOptions, 'layout' | 'paper'>): {
    w: number;
    h: number;
};
/** Cells in reading order (left to right, top to bottom); y is from the bottom edge. */
export declare function cellRects(o: Pick<NupOptions, 'layout' | 'paper'>): Cell[];
/**
 * Which source page (0-based, null = blank) goes in each slot of each sheet
 * side. For n-up, one side per sheet in order. For a booklet the page count is
 * padded to a multiple of 4 and sides alternate front/back so that printing
 * double-sided (flip on the short edge) and folding in half gives the book.
 */
export declare function sides(count: number, layout: Layout): (number | null)[][];
export declare function nupPdf(file: File, o: NupOptions, onProgress?: (done: number, total: number) => void): Promise<Blob>;
