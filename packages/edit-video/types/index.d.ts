// Public types of @chalidade/edit-video. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface ClipItem {
    id: string;
    file: File;
    info: MediaInfo;
}
export type Rotate = 0 | 90 | 180 | 270;
export type Aspect = 'original' | '1:1' | '16:9' | '9:16' | '4:3' | '4:5';
export interface EditOptions {
    rotate: Rotate;
    aspect: Aspect;
    mute: boolean;
}
export declare const ASPECTS: Record<Exclude<Aspect, 'original'>, number>;
/** Size after turning by `rotate` degrees. */
export declare const rotated: (w: number, h: number, rotate: Rotate) => {
    w: number;
    h: number;
};
/** Output size: the first clip's turned size, cropped to the aspect, long side capped, both sides even. */
export declare function outputSize(first: {
    width: number;
    height: number;
}, opts: Pick<EditOptions, 'rotate' | 'aspect'>): {
    width: number;
    height: number;
};
/**
 * Where a frame of size sw×sh goes on a dw×dh canvas. `cover` fills the canvas
 * (cropping the overflow equally on both sides); `contain` letterboxes.
 */
export declare function placeFrame(sw: number, sh: number, dw: number, dh: number, cover: boolean): {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** Joins the clips (each trimmed to its own start/end in `info`) into one MP4. */
export declare function editVideo(clips: ClipItem[], opts: EditOptions, onProgress: (p: number) => void, onStart: (cancel: () => void) => void): Promise<{
    blob: Blob;
    duration: number;
    width: number;
    height: number;
}>;

export declare class UnsupportedMediaError extends Error {
}
export declare class NoEncoderError extends Error {
}
export declare const hasWebCodecs: () => boolean;
export interface MediaInfo {
    /** Seconds. */
    duration: number;
    video?: {
        width: number;
        height: number;
        codec: string | null;
        fps: number;
        bitrate: number;
    };
    audio?: {
        codec: string | null;
        channels: number;
        sampleRate: number;
        bitrate: number;
    };
}
export declare function probeMedia(file: File): Promise<MediaInfo>;
export declare const isCanceled: (e: unknown) => boolean;
