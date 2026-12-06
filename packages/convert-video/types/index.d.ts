// Public types of @chalidade/convert-video. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Mediabunny's codec names (the library is bundled, so they are spelled out here). */
export type VideoCodec = 'avc' | 'hevc' | 'vp9' | 'av1' | 'vp8' | 'prores';
export type AudioCodec = 'aac' | 'opus' | 'mp3' | 'vorbis' | 'flac' | 'ac3' | 'eac3' | 'dts' | 'pcm-s16' | 'pcm-s16be' | 'pcm-s24' | 'pcm-s24be' | 'pcm-s32' | 'pcm-s32be' | 'pcm-f32' | 'pcm-f32be' | 'pcm-f64' | 'pcm-f64be' | 'pcm-u8' | 'pcm-s8' | 'ulaw' | 'alaw';
export type VideoOut = 'mp4' | 'webm' | 'mov' | 'mkv';
/** Target short side in pixels; 0 keeps the original size. */
export type Resolution = 0 | 1080 | 720 | 480 | 360;
export type Quality = 'high' | 'medium' | 'low';
/**
 * `video`/`audio`: codecs to encode to, in order of preference. `copy`: source
 * codecs kept as they are — for MP4/MOV only H.264/HEVC + AAC/MP3, because
 * VP9 or Opus inside MP4 is valid but won't play on iPhones, WhatsApp and many TVs.
 */
export declare const OUTPUTS: Record<VideoOut, {
    label: string;
    ext: string;
    mime: string;
    video: VideoCodec[];
    audio: AudioCodec[];
    copy: string[];
}>;
/** Output size for a target short side, keeping the aspect ratio and even dimensions (encoders need them). */
export declare function targetSize(width: number, height: number, resolution: Resolution): {
    width: number;
    height: number;
};
/** Whether the video track can be copied into `out` without re-encoding. */
export declare function canCopy(info: MediaInfo, out: VideoOut, resolution: Resolution): boolean;
export declare class TooBigError extends Error {
}
export declare function convertVideo(file: File, info: MediaInfo, opts: {
    out: VideoOut;
    resolution: Resolution;
    quality: Quality;
    keepAudio: boolean;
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
/** Audio-only outputs the audio tools offer. */
export declare const isCanceled: (e: unknown) => boolean;
