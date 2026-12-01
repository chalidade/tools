// Saves a song in another key: every decoded chunk goes through the
// PitchShifter and the result is encoded at the original length.

import type { AudioSample } from 'mediabunny'
import { AUDIO_OUTPUTS, convertMedia, ensureAudioEncoder, NoEncoderError, type AudioOut, type MediaInfo } from '@/lib/media'
import { PitchShifter } from './shift'

function join(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(a.length + b.length)
  out.set(a)
  out.set(b, a.length)
  return out
}

export async function shiftPitch(
  file: File,
  info: MediaInfo,
  semitones: number,
  audioOut: AudioOut,
  onProgress: (p: number) => void,
  onStart: (cancel: () => void) => void,
) {
  const mb = await import('mediabunny')
  const choice = AUDIO_OUTPUTS[audioOut]
  if (choice.codec && !(await ensureAudioEncoder(choice.codec))) throw new NoEncoderError('audio')

  let shifter: PitchShifter | null = null
  let written = 0
  let flushed = false
  const endsAt = info.duration

  return convertMedia({
    file,
    mimeType: choice.mimeType,
    format: choice.format,
    video: { discard: true },
    audio: {
      codec: choice.codec ?? 'pcm-s16',
      bitrate: choice.codec ? 192_000 : undefined,
      forceTranscode: true,
      process: (sample: AudioSample) => {
        const channels = sample.numberOfChannels
        const rate = sample.sampleRate
        shifter ??= new PitchShifter(channels, rate, semitones)
        const planes = Array.from({ length: channels }, (_, c) => {
          const plane = new Float32Array(sample.numberOfFrames)
          sample.copyTo(plane, { planeIndex: c, format: 'f32-planar' })
          return plane
        })
        let out = shifter.push(planes)
        // The last chunk: also emit what the shifter still holds.
        if (!flushed && sample.timestamp + sample.duration >= endsAt - 0.02) {
          flushed = true
          const rest = shifter.flush()
          out = out.map((p, c) => join(p, rest[c]))
        }
        const n = out[0]?.length ?? 0
        if (!n) return []
        const data = new Float32Array(n * channels)
        out.forEach((p, c) => data.set(p, c * n))
        const result = new mb.AudioSample({ data, format: 'f32-planar', numberOfChannels: channels, sampleRate: rate, timestamp: written / rate })
        written += n
        return result
      },
    },
    onProgress,
    onStart,
  })
}
