// Video format conversion on top of src/lib/media.ts. When the source's codecs
// fit the new container and the size stays, the packets are copied as they are
// (a remux: seconds, no quality loss — MOV/MKV → MP4 usually); otherwise the
// video is re-encoded with the first codec this browser can encode for it.

import type { AudioCodec, VideoCodec } from 'mediabunny'
import { convertMedia, ensureAudioEncoder, freeStorage, NoEncoderError, openDiskOutput, type MediaInfo } from '@/lib/media'

export type VideoOut = 'mp4' | 'webm' | 'mov' | 'mkv'
/** Target short side in pixels; 0 keeps the original size. */
export type Resolution = 0 | 1080 | 720 | 480 | 360
export type Quality = 'high' | 'medium' | 'low'

/**
 * `video`/`audio`: codecs to encode to, in order of preference. `copy`: source
 * codecs kept as they are — for MP4/MOV only H.264/HEVC + AAC/MP3, because
 * VP9 or Opus inside MP4 is valid but won't play on iPhones, WhatsApp and many TVs.
 */
export const OUTPUTS: Record<
  VideoOut,
  { label: string; ext: string; mime: string; video: VideoCodec[]; audio: AudioCodec[]; copy: string[] }
> = {
  mp4: { label: 'MP4', ext: 'mp4', mime: 'video/mp4', video: ['avc', 'hevc', 'vp9', 'av1'], audio: ['aac', 'mp3'], copy: ['avc', 'hevc', 'aac', 'mp3'] },
  webm: { label: 'WebM', ext: 'webm', mime: 'video/webm', video: ['vp9', 'vp8', 'av1'], audio: ['opus', 'vorbis'], copy: ['vp9', 'vp8', 'av1', 'opus', 'vorbis'] },
  mov: { label: 'MOV', ext: 'mov', mime: 'video/quicktime', video: ['avc', 'hevc'], audio: ['aac', 'mp3'], copy: ['avc', 'hevc', 'aac', 'mp3'] },
  mkv: { label: 'MKV', ext: 'mkv', mime: 'video/x-matroska', video: ['avc', 'hevc', 'vp9', 'av1', 'vp8'], audio: ['aac', 'opus', 'mp3', 'vorbis', 'flac'], copy: ['avc', 'hevc', 'vp9', 'av1', 'vp8', 'aac', 'opus', 'mp3', 'vorbis', 'flac'] },
}

/** Output size for a target short side, keeping the aspect ratio and even dimensions (encoders need them). */
export function targetSize(width: number, height: number, resolution: Resolution) {
  const short = Math.min(width, height)
  const scale = resolution && resolution < short ? resolution / short : 1
  const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2)
  return { width: even(width), height: even(height) }
}

/** Whether the video track can be copied into `out` without re-encoding. */
export function canCopy(info: MediaInfo, out: VideoOut, resolution: Resolution) {
  const v = info.video
  if (!v?.codec || !OUTPUTS[out].copy.includes(v.codec)) return false
  return !resolution || resolution >= Math.min(v.width, v.height)
}

/** Above this the output streams to disk; a buffer that size would crash the tab. */
const MEMORY_LIMIT = 700 * 1024 * 1024

export class TooBigError extends Error {}

export async function convertVideo(
  file: File,
  info: MediaInfo,
  opts: { out: VideoOut; resolution: Resolution; quality: Quality; keepAudio: boolean },
  onProgress: (p: number) => void,
  onStart: (cancel: () => void) => void,
) {
  const o = OUTPUTS[opts.out]
  const v = info.video!
  const copy = canCopy(info, opts.out, opts.resolution)
  const { width, height } = targetSize(v.width, v.height, opts.resolution)

  let audio: Parameters<typeof convertMedia>[0]['audio'] = { discard: true }
  if (opts.keepAudio && info.audio) {
    if (o.copy.includes(info.audio.codec ?? '')) audio = {}
    else {
      // The first audio codec this container takes that we can encode here (AAC/MP3 have wasm fallbacks).
      let codec: AudioCodec | null = null
      for (const c of o.audio) if (await ensureAudioEncoder(c)) { codec = c; break }
      if (!codec) throw new NoEncoderError('audio')
      audio = { codec, bitrate: 128_000, sampleRate: codec === 'opus' || codec === 'vorbis' ? 48_000 : undefined }
    }
  }

  let disk = null
  if (file.size > MEMORY_LIMIT) {
    const free = await freeStorage()
    if (free !== null && free < file.size * 1.3) throw new TooBigError()
    disk = await openDiskOutput(`converted.${o.ext}`)
    if (!disk) throw new TooBigError()
  }

  return convertMedia({
    file,
    mimeType: o.mime,
    disk,
    format: (mb, toDisk) =>
      opts.out === 'mp4'
        ? new mb.Mp4OutputFormat({ fastStart: toDisk ? false : 'in-memory' })
        : opts.out === 'mov'
          ? new mb.MovOutputFormat({ fastStart: toDisk ? false : 'in-memory' })
          : opts.out === 'webm'
            ? new mb.WebMOutputFormat()
            : new mb.MkvOutputFormat(),
    video: async (mb) => {
      if (copy) return {}
      const quality = { high: mb.QUALITY_HIGH, medium: mb.QUALITY_MEDIUM, low: mb.QUALITY_LOW }[opts.quality]
      const codec = await mb.getFirstEncodableVideoCodec(o.video, { width, height })
      if (!codec) throw new NoEncoderError('video')
      return { codec, width, height, fit: 'fill', quality, forceTranscode: true }
    },
    audio,
    onProgress,
    onStart,
  })
}
