// Public types of @chalidade/duplicate-photos. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const HASH_W = 9;
export declare const HASH_H = 8;
/** `gray` is 9×8 = 72 values; returns 16 hex digits. */
export declare function dhash(gray: ArrayLike<number>): string;
/** Number of differing bits between two 16-digit hashes. */
export declare function hamming(a: string, b: string): number;
/** Groups indexes whose hashes are within `threshold` bits (single linkage). Singles are dropped. */
export declare function groupSimilar(hashes: (string | null)[], threshold: number): number[][];

/**
 * The 64-bit difference hash of a photo (EXIF rotation applied), plus its
 * size. Works on the main thread and in a worker (OffscreenCanvas).
 */
export declare function hashImage(file: Blob): Promise<{
    hash: string;
    width: number;
    height: number;
}>;
