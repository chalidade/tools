// Public types of @chalidade/foto-ke-video. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface SlideshowJob extends Options {
    photos: DecodedImage[];
    ratio: RatioId;
    fps: number;
    music: {
        file: File;
        start: number;
        loop: boolean;
    } | null;
}
export declare function drawFrame(ctx: CanvasRenderingContext2D, photos: DecodedImage[], t: number, o: Options, w: number, h: number): void;
/** Reads a song into one AudioBuffer (the whole file; songs are a few MB). */
export declare function decodeSong(file: File): Promise<AudioBuffer>;
/** The song's length in seconds, or null if the browser cannot read it. */
export declare function songLength(file: File): Promise<number | null>;
export declare function makeSlideshow(job: SlideshowJob, onProgress: (p: number) => void, isCanceled: () => boolean): Promise<Blob>;

export type RatioId = '9:16' | '1:1' | '16:9';
export declare const SIZES: Record<RatioId, [number, number]>;
export interface Options {
    /** Seconds each photo stays. */
    seconds: number;
    /** Cross-fade length in seconds (0 = hard cut). */
    fade: number;
    /** Slow zoom: extra scale reached at the end of a photo (0 = none, 0.12 = 12 %). */
    zoom: number;
}
export interface Layer {
    index: number;
    alpha: number;
    /** Scale on top of "cover". */
    scale: number;
}
export declare const totalSeconds: (count: number, o: Options) => number;
/** Fade can never be longer than the photo itself. */
export declare const effectiveFade: (o: Options) => number;
/**
 * What to draw at time `t`: the outgoing photo (full) and, while fading in, the next one on top.
 * A photo keeps zooming while it fades out, so it never freezes.
 */
export declare function layersAt(t: number, count: number, o: Options): Layer[];
/** Source rectangle that covers a `cw`×`ch` canvas, zoomed towards the centre. */
export declare function coverSource(iw: number, ih: number, cw: number, ch: number, scale: number): {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
};
/** The song laid over the video: start offset, then looped (or not) to `total`. Returns [songTime] for output sample `i`. */
export declare function songFrame(i: number, startFrame: number, songFrames: number, loop: boolean): number | null;
/** Volume at output time `t` (s): short fade in, fade out over the last second. */
export declare function gainAt(t: number, total: number): number;

export declare class UnreadableImageError extends Error {
}
export interface DecodedImage {
    source: CanvasImageSource;
    width: number;
    height: number;
    /** Frees the decoded pixels. */
    close: () => void;
}
/**
 * Decodes an image file with its EXIF rotation applied, so phone photos come
 * out upright. SVG goes through an <img> (createImageBitmap rejects SVG in
 * some browsers) and is drawn at its own size, or 512 px when it has none.
 */
export declare function decodeImage(file: File): Promise<DecodedImage>;

export declare class NoEncoderError extends Error {
}
export declare const hasWebCodecs: () => boolean;
