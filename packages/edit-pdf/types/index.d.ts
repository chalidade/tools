// Public types of @chalidade/edit-pdf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export type FontKey = 'sans' | 'serif' | 'mono';
export type Pt = [number, number];
interface Base {
    id: string;
    /** 1-based page number. */
    page: number;
    color: string;
}
export type Item = Base & ({
    kind: 'text';
    x: number;
    y: number;
    text: string;
    size: number;
    font: FontKey;
    bold: boolean;
} | {
    kind: 'rect';
    x: number;
    y: number;
    w: number;
    h: number;
    stroke: number;
    fill: boolean;
} | {
    kind: 'line';
    x: number;
    y: number;
    x2: number;
    y2: number;
    stroke: number;
} | {
    kind: 'check';
    x: number;
    y: number;
    size: number;
} | {
    kind: 'draw';
    points: Pt[];
    stroke: number;
} | {
    kind: 'image';
    x: number;
    y: number;
    w: number;
    imageId: string;
});
export interface PickedImage {
    id: string;
    bytes: Uint8Array;
    mime: 'image/png' | 'image/jpeg';
    url: string;
    width: number;
    height: number;
}
/** True when the text has characters the standard (WinAnsi) PDF fonts cannot draw; editPdf drops them. */
export declare const hasUnsupported: (text: string) => boolean;
/** Reads a PNG or JPEG (other formats are converted to PNG) for an `image` item. */
export declare function readImage(file: File): Promise<PickedImage>;
/** Draws the items on their pages (1-based `page`, points from the page's top-left as shown) and saves the PDF. */
export declare function editPdf(file: File, items: Item[], images: PickedImage[]): Promise<Blob>;
