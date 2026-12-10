// Removes the given ranges from a video or recording and joins the rest:
// video frames inside a cut are dropped, audio is split to the exact sample,
// and everything after a cut moves earlier by what was taken out.

import { convertMedia, ensureAudioEncoder, NoEncoderError } from '@/lib/media'
import type { AudioSample } from 'mediabunny'
import { keptRanges, type Range } from './silence'

export async function cutRanges(
  file: File,
  cuts: Range[],
  duration: number,
  hasVideo: boolean,
  onProgress: (p: number) => void,
  onStart: (cancel: () => void) => void,
): Promise<Blob> {
  const mb = await import('mediabunny')
  if (!(await ensureAudioEncoder('aac'))) throw new NoEncoderError('audio')
  const kept = keptRanges(cuts, duration)
  // Time removed before t (t inside a kept range).
  const shift = (t: number) => cuts.reduce((s, [a, b]) => (b <= t + 1e-6 ? s + (b - a) : s), 0)
  const inCut = (t: number) => cuts.some(([a, b]) => t >= a && t < b)

  return convertMedia({
    file,
    format: (m, toDisk) => new m.Mp4OutputFormat({ fastStart: toDisk ? false : 'in-memory' }),
    mimeType: hasVideo ? 'video/mp4' : 'audio/mp4',
    video: hasVideo
      ? async (m, size) => {
          const codec = await m.getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], size)
          if (!codec) throw new NoEncoderError('video')
          return {
            codec,
            forceTranscode: true,
            process: (sample) => {
              const t = sample.timestamp
              if (inCut(t)) return null
              const out = sample.clone()
              out.setTimestamp(t - shift(t))
              return out
            },
          }
        }
      : { discard: true },
    audio: {
      codec: 'aac',
      forceTranscode: true,
      process: (sample: AudioSample) => {
        const sr = sample.sampleRate
        const n = sample.numberOfFrames
        const ch = sample.numberOfChannels
        const t0 = sample.timestamp
        const t1 = t0 + n / sr
        const parts: AudioSample[] = []
        let planes: Float32Array[] | null = null
        for (const [a, b] of kept) {
          if (b <= t0 || a >= t1) continue
          const from = Math.max(0, Math.round((a - t0) * sr))
          const to = Math.min(n, Math.round((b - t0) * sr))
          if (to - from <= 0) continue
          if (from === 0 && to === n) {
            const out = sample.clone()
            out.setTimestamp(t0 - shift(t0))
            parts.push(out)
            continue
          }
          planes ??= Array.from({ length: ch }, (_, c) => {
            const p = new Float32Array(n)
            sample.copyTo(p, { planeIndex: c, format: 'f32-planar' })
            return p
          })
          const len = to - from
          const data = new Float32Array(len * ch)
          for (let c = 0; c < ch; c++) data.set(planes[c].subarray(from, to), c * len)
          const start = t0 + from / sr
          parts.push(new mb.AudioSample({ data, format: 'f32-planar', numberOfChannels: ch, sampleRate: sr, timestamp: start - shift(start) }))
        }
        return parts
      },
    },
    onProgress,
    onStart,
  })
}
