// Public types of @chalidade/ubah-nada. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Output formats: MP3, M4A (AAC) or WAV. */
export type AudioOut = 'mp3' | 'm4a' | 'wav'

/** Changes the pitch of planar float32 audio, chunk by chunk. */
export interface SpeedProcessor {
    push(planes: Float32Array[]): Float32Array[];
    /** Whatever is still buffered, once the input has ended. */
    flush(): Float32Array[];
}

/** Saves the song `semitones` higher (or lower) at its original length. `info` comes from probeMedia. */
export declare function shiftPitch(file: File, info: MediaInfo, semitones: number, audioOut: AudioOut, onProgress: (p: number) => void, onStart: (cancel: () => void) => void): Promise<Blob>;

export declare const MIN_SEMITONES = -12;
export declare const MAX_SEMITONES = 12;
export declare const pitchRatio: (semitones: number) => number;
/** Moves the pitch of streamed audio without changing its length (time-stretch, then resample). */
export declare class PitchShifter implements SpeedProcessor {
    constructor(channels: number, sampleRate: number, semitones: number);
    push(planes: Float32Array[]): Float32Array<ArrayBuffer>[];
    flush(): Float32Array<ArrayBuffer>[];
}
/** Shifts a whole buffer at once (for the short preview). */
export declare function shiftAll(planes: Float32Array[], sampleRate: number, semitones: number, chunk?: number): Float32Array<ArrayBufferLike>[];
/** 16-bit PCM WAV of planar float samples, for the preview player. */
export declare function wavBlob(planes: Float32Array[], sampleRate: number): Blob;
/** "C♯ minor" for a tonic moved by `semitones`; `major`/`minor` words come from the caller. */
export declare function shiftedKey(tonic: number, minor: boolean, semitones: number, words: {
    major: string;
    minor: string;
}): string;

/** The song's key (tonic: pitch class, C = 0), or null when it is too short or unclear. */
export declare function detectKey(file: File): Promise<{ tonic: number; minor: boolean } | null>;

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
