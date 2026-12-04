// Public types of @chalidade/redact-pdf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}
/** Rect between two drag points (any direction), clamped to the page. */
export declare function rectFromPoints(ax: number, ay: number, bx: number, by: number): Rect;
/** Ignore accidental taps. */
export declare const isUsable: (r: Rect) => boolean;
export declare function redactPdf(file: File, marks: Map<number, Rect[]>, dpi: number, onProgress: (done: number, total: number) => void, signal?: {
    cancelled: boolean;
}): Promise<Blob>;
