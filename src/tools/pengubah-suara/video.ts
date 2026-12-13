// Puts processed audio back under a video: the picture is copied as is and the
// original sound is replaced sample by sample (same pattern as add-music).

import { ensureAudioEncoder, NoEncoderError, UnsupportedMediaError } from '@/lib/media'

const RATE = 48_000

/** `planes`: stereo audio at 48 kHz, the same length as the video or shorter (the rest is silence). */
export async function replaceAudio(
  video: File,
  planes: Float32Array[],
  onProgress: (p: number) => void,
  onStart: (cancel: () => void) => void,
): Promise<Blob> {
  const mb = await import('mediabunny')
  if (!(await ensureAudioEncoder('aac'))) throw new NoEncoderError('audio')
  const input = new mb.Input({ formats: mb.ALL_FORMATS, source: new mb.BlobSource(video) })
  try {
    const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
    const conversion = await mb.Conversion.init({
      input,
      output,
      tracks: 'primary',
      audio: {
        numberOfChannels: 2,
        sampleRate: RATE,
        codec: 'aac',
        bitrate: 192_000,
        forceTranscode: true,
        process: (sample) => {
          const n = sample.numberOfFrames
          const at = Math.max(0, Math.round(sample.timestamp * RATE))
          const data = new Float32Array(n * 2)
          for (let c = 0; c < 2; c++) {
            const src = planes[Math.min(c, planes.length - 1)]
            for (let i = 0; i < n; i++) data[c * n + i] = src[at + i] ?? 0
          }
          return new mb.AudioSample({ data, format: 'f32-planar', numberOfChannels: 2, sampleRate: RATE, timestamp: sample.timestamp })
        },
      },
      showWarnings: false,
    })
    if (!conversion.isValid) throw new UnsupportedMediaError(video.name)
    onStart(() => void conversion.cancel())
    conversion.onProgress = onProgress
    await conversion.execute()
    const buffer = (output.target as InstanceType<typeof mb.BufferTarget>).buffer
    if (!buffer) throw new Error('empty output')
    return new Blob([buffer], { type: 'video/mp4' })
  } finally {
    input.dispose()
  }
}
