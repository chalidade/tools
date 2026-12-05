// Public types of @chalidade/pdf-extract-images. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export interface ExtractedImage {
    id: number;
    /** 1-based page the image is used on (0 when no page references it). */
    page: number;
    width: number;
    height: number;
    ext: 'jpg' | 'png';
    blob: Blob;
}
export interface ExtractResult {
    images: ExtractedImage[];
    /** Images that could not be decoded (JPEG 2000, JBIG2, CCITT, stencil masks, special colour spaces). */
    skipped: number;
}
export declare function extractImages(file: File, onProgress?: (done: number, total: number) => void): Promise<ExtractResult>;
/** "foto-p3-2.jpg" */
export declare function imageFileName(base: string, im: ExtractedImage, index: number): string;
