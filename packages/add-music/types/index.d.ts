// Public types of @chalidade/add-music. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface AddMusicOptions extends MixOptions {
    /** Where in the song to start, in seconds. */
    musicStart: number;
}
export declare function addMusic(video: File, info: MediaInfo, music: File, musicInfo: MediaInfo, opts: AddMusicOptions, onProgress: (p: number) => void, onStart: (cancel: () => void) => void): Promise<Blob>;

export interface MixOptions {
    /** 0–1. */
    musicVolume: number;
    /** 0–1; 0 mutes the video's own sound. */
    originalVolume: number;
    loop: boolean;
    /** Fade the music in at the start and out at the end. */
    fade: boolean;
    duck: boolean;
}
export declare const FADE_SECONDS = 2;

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
/** Audio-only outputs the audio tools offer. */
export declare const isCanceled: (e: unknown) => boolean;
