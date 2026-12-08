// Public types of @chalidade/image-to-dng. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface DngResult {
    blob: Blob;
    width: number;
    height: number;
}
export declare function imageToDng(file: File, onProgress: (done: number) => void): Promise<DngResult>;

export interface DngInput {
    /** RGBA, row by row, alpha ignored (flatten before). */
    rgba: Uint8ClampedArray;
    width: number;
    height: number;
    /** Capture/creation time written as DateTime. */
    date?: Date;
    /** Called with 0…1 while tiles are encoded. */
    onProgress?: (done: number) => void;
}
/** Encodes the picture as a DNG file. */
export declare function encodeDng({ rgba, width, height, date, onProgress }: DngInput): Blob;
