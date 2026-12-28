// Public types of @chalidade/lembar-menebalkan-huruf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const PAGE_W = 1240;
export declare const PAGE_H = 1754;
export interface SheetOpts {
    lines: string[];
    /** Letter height (cap height) in mm. */
    sizeMm: number;
    /** Rows per text line. */
    repeat: number;
    title: string;
    showName: boolean;
    /** CSS font family. */
    font: string;
    labels: {
        name: string;
        date: string;
    };
}
/** Draws the sheets, one A4 canvas per page. Needs a browser. */
export declare function drawSheets(o: SheetOpts): HTMLCanvasElement[];
