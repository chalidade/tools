// Saves the processed audio: the whole track is rendered once through the
// chain in an OfflineAudioContext, then a Mediabunny conversion swaps each
// audio packet's samples for the rendered ones (video is copied as is).

import type { AudioSample } from 'mediabunny'
import { AUDIO_OUTPUTS, convertMedia, ensureAudioEncoder, NoEncoderError, type AudioOut } from '@/lib/media'
import { resampleSlice } from './dsp'

export async function saveProcessed(
  file: File,
  rendered: AudioBuffer,
  hasVideo: boolean,
  out: AudioOut,
  onProgress: (p: number) => void,
  onStart: (cancel: () => void) => void,
): Promise<{ blob: Blob; ext: string }> {
  const mb = await import('mediabunny')
  const choice = hasVideo ? null : AUDIO_OUTPUTS[out]
  const codec = hasVideo ? 'aac' : choice!.codec
  if (codec && !(await ensureAudioEncoder(codec))) throw new NoEncoderError('audio')
  const planes = Array.from({ length: rendered.numberOfChannels }, (_, c) => rendered.getChannelData(c))
  const blob = await convertMedia({
    file,
    format: hasVideo ? (m, toDisk) => new m.Mp4OutputFormat({ fastStart: toDisk ? false : 'in-memory' }) : choice!.format,
    mimeType: hasVideo ? 'video/mp4' : choice!.mimeType,
    video: hasVideo ? {} : { discard: true },
    audio: {
      ...(codec ? { codec } : { codec: 'pcm-s16' as const }),
      forceTranscode: true,
      process: (sample: AudioSample) => {
        const sr = sample.sampleRate
        const n = sample.numberOfFrames
        const ch = sample.numberOfChannels
        const start = Math.round(sample.timestamp * sr)
        const data = new Float32Array(n * ch)
        for (let c = 0; c < ch; c++) data.set(resampleSlice(planes[Math.min(c, planes.length - 1)], rendered.sampleRate, start, n, sr), c * n)
        return new mb.AudioSample({ data, format: 'f32-planar', numberOfChannels: ch, sampleRate: sr, timestamp: sample.timestamp })
      },
    },
    onProgress,
    onStart,
  })
  return { blob, ext: hasVideo ? 'mp4' : choice!.ext }
}
