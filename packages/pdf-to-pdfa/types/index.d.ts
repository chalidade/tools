// Public types of @chalidade/pdf-to-pdfa. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export type Mode = 'auto' | 'image';
export interface PdfaResult {
    blob: Blob;
    /** How the file was made: text kept, or pages rendered as images. */
    made: 'vector' | 'image';
    /** Why vector mode was not possible (font names, "CMYK"). */
    problems: string[];
}
export declare function toPdfA(file: File, mode: Mode, onProgress: (stage: string) => void): Promise<PdfaResult>;
