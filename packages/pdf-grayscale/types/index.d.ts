// Public types of @chalidade/pdf-grayscale. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export type GrayMode = 'gray' | 'bw';
export interface GrayOptions {
    mode: GrayMode;
    /** bw: luminance below this is black. */
    threshold: number;
    /** gray: push near-white (paper tint, light backgrounds) to pure white. */
    whiteBg: boolean;
}
export declare function convertPixels(data: Uint8ClampedArray, o: GrayOptions): void;
export declare const DPI_VALUES: readonly [100, 150, 200];
/** Renders each page, converts it, and rebuilds a PDF of page images. */
export declare function grayscalePdf(file: File, o: GrayOptions, dpi: number, onProgress: (done: number, total: number) => void, signal?: {
    cancelled: boolean;
}): Promise<Blob>;
