// Public types of @chalidade/compress-gif. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface GifOptions {
    /** Output width in px; 0 keeps the original. */
    width: number;
    /** Palette size per frame: 256, 128, 64 or 32. */
    colors: number;
    /** Keep every n-th frame (1 = all); dropped frames' time goes to the kept one. */
    every: number;
}
export interface GifResult {
    blob: Blob;
    width: number;
    height: number;
    frames: number;
    sourceFrames: number;
}
export declare const hasImageDecoder: () => boolean;
export declare function compressGif(file: File, opts: GifOptions, onProgress: (stage: string) => void): Promise<GifResult>;
