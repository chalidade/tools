// A canvas animation (and optionally a sound track) to MP4, frame by frame
// with Mediabunny: for videos made from scratch. Videos made from a video go
// through video-redraw.ts instead.

import { ensureAudioEncoder, NoEncoderError } from '@/lib/media'

export interface CanvasVideoJob {
  width: number
  height: number
  fps: number
  seconds: number
  /** Draws the frame at time t (seconds from the start of the video). */
  draw: (ctx: CanvasRenderingContext2D, t: number) => void
  /** Sound for the whole video, played from `from` seconds into the buffer. */
  audio?: { buffer: AudioBuffer; from: number }
}

export async function renderCanvasVideo(job: CanvasVideoJob, onProgress: (p: number) => void, cancelled: () => boolean): Promise<Blob> {
  const mb = await import('mediabunny')
  const { width, height, fps } = job
  const codec = await mb.getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], { width, height })
  if (!codec) throw new NoEncoderError('video')
  if (job.audio && !(await ensureAudioEncoder('aac'))) throw new NoEncoderError('audio')

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
  const video = new mb.CanvasSource(canvas, { codec, bitrate: mb.QUALITY_HIGH, keyFrameInterval: 2 })
  output.addVideoTrack(video, { frameRate: fps })
  const audio = job.audio && new mb.AudioBufferSource({ codec: 'aac', bitrate: 192_000 })
  if (audio) output.addAudioTrack(audio)
  await output.start()

  const check = async () => {
    if (!cancelled()) return
    await output.cancel()
    throw new Error('canceled')
  }
  const frames = Math.max(1, Math.round(job.seconds * fps))
  for (let i = 0; i < frames; i++) {
    await check()
    job.draw(ctx, i / fps)
    await video.add(i / fps, 1 / fps)
    onProgress(((i + 1) / frames) * (audio ? 0.92 : 1))
  }
  video.close()
  if (audio && job.audio) {
    // One second at a time, so the encoder's queue never balloons.
    const { buffer, from } = job.audio
    const rate = buffer.sampleRate
    const start = Math.floor(from * rate)
    const end = Math.min(buffer.length, start + Math.round((frames / fps) * rate))
    for (let at = start; at < end; at += rate) {
      await check()
      const n = Math.min(rate, end - at)
      const part = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: rate })
      for (let c = 0; c < 2; c++) part.copyToChannel(buffer.getChannelData(Math.min(c, buffer.numberOfChannels - 1)).subarray(at, at + n) as Float32Array<ArrayBuffer>, c)
      await audio.add(part)
    }
    audio.close()
  }
  await output.finalize()
  onProgress(1)
  return new Blob([output.target.buffer!], { type: 'video/mp4' })
}
