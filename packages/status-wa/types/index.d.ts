// Public types of @chalidade/status-wa. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Longest Status clip in seconds. WhatsApp has changed this over time (15 → 30 → 60), so it is a choice. */
export declare const LIMITS: readonly [15, 30, 60];
export type Limit = (typeof LIMITS)[number];
/** WhatsApp refuses media above ~16 MB; stay under it with room for container overhead. */
export declare const MAX_BYTES: number;
/** Equal pieces no longer than `limit` seconds: 70 s at 30 → 3 × 23.3 s, never a 1-second leftover. */
export declare function planSegments(duration: number, limit: number): {
    start: number;
    end: number;
}[];
/** Video bitrate that keeps a piece of `seconds` under MAX_BYTES, capped for quality sanity. */
export declare function videoBitrateFor(seconds: number, sourceBitrate?: number): number;
/** Short side 720 px at most (Status is re-compressed by WhatsApp anyway), even dimensions. */
export declare function statusSize(width: number, height: number): {
    width: number;
    height: number;
};
export declare function cutSegment(file: File, info: MediaInfo, range: {
    start: number;
    end: number;
}, onProgress: (p: number) => void, onStart: (cancel: () => void) => void): Promise<Blob>;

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
