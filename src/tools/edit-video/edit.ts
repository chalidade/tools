// Light video editing in the visitor's browser: rotate, crop to an aspect
// ratio, drop the sound, and join several clips into one MP4. Frames are
// decoded by a Mediabunny CanvasSink, drawn onto one canvas (rotated, then
// cropped/letterboxed to the output size) and encoded by a CanvasSource, so a
// clip of any size or orientation can follow another. Audio goes through a
// throwaway conversion per clip (remixed to one rate/layout) into one shared
// encoder, like merge-audio. Built on src/lib/media.ts.

import { ensureAudioEncoder, NoEncoderError, UnsupportedMediaError, type MediaInfo } from '@/lib/media'

export interface ClipItem {
  id: string
  file: File
  info: MediaInfo
}

export type Rotate = 0 | 90 | 180 | 270
export type Aspect = 'original' | '1:1' | '16:9' | '9:16' | '4:3' | '4:5'

export interface EditOptions {
  rotate: Rotate
  aspect: Aspect
  mute: boolean
}

export const ASPECTS: Record<Exclude<Aspect, 'original'>, number> = {
  '1:1': 1,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  '4:3': 4 / 3,
  '4:5': 4 / 5,
}

const MAX_SIDE = 1920

/** Size after turning by `rotate` degrees. */
export const rotated = (w: number, h: number, rotate: Rotate) => (rotate === 90 || rotate === 270 ? { w: h, h: w } : { w, h })

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2)

/** Output size: the first clip's turned size, cropped to the aspect, long side capped, both sides even. */
export function outputSize(first: { width: number; height: number }, opts: Pick<EditOptions, 'rotate' | 'aspect'>) {
  const r = rotated(first.width, first.height, opts.rotate)
  let w = r.w
  let h = r.h
  if (opts.aspect !== 'original') {
    const ratio = ASPECTS[opts.aspect]
    if (w / h > ratio) w = h * ratio
    else h = w / ratio
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h))
  return { width: even(w * scale), height: even(h * scale) }
}

/**
 * Where a frame of size sw×sh goes on a dw×dh canvas. `cover` fills the canvas
 * (cropping the overflow equally on both sides); `contain` letterboxes.
 */
export function placeFrame(sw: number, sh: number, dw: number, dh: number, cover: boolean) {
  const k = cover ? Math.max(dw / sw, dh / sh) : Math.min(dw / sw, dh / sh)
  const w = sw * k
  const h = sh * k
  return { x: (dw - w) / 2, y: (dh - h) / 2, w, h }
}

export async function editVideo(
  clips: ClipItem[],
  opts: EditOptions,
  onProgress: (p: number) => void,
  onStart: (cancel: () => void) => void,
) {
  const mb = await import('mediabunny')
  const first = clips[0].info.video!
  const { width, height } = outputSize(first, opts)
  const withAudio = !opts.mute
  // Crop = fill the frame (cover) for a set aspect; "original" keeps the whole picture.
  const cover = opts.aspect !== 'original'

  const codec = await mb.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'], { width, height })
  if (!codec) throw new NoEncoderError('video')
  if (withAudio && !(await ensureAudioEncoder('aac'))) throw new NoEncoderError('audio')

  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d')!
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
  const video = new mb.CanvasSource(canvas, { codec, quality: mb.QUALITY_HIGH, sizeChangeBehavior: 'fill' })
  output.addVideoTrack(video)

  const sampleRate = 48_000
  const channels = 2
  const anyAudio = withAudio && clips.some((c) => c.info.audio)
  const audio = anyAudio ? new mb.AudioSampleSource({ codec: 'aac', bitrate: 192_000 }) : null
  if (audio) output.addAudioTrack(audio)
  await output.start()

  let canceled = false
  let current: { cancel: () => Promise<void> } | null = null
  onStart(() => {
    canceled = true
    void current?.cancel()
  })

  const total = clips.reduce((n, c) => n + c.info.duration, 0)
  let offset = 0 // seconds already laid down

  const silence = async (from: number, to: number) => {
    const frames = Math.round((to - from) * sampleRate)
    if (!audio || frames < Math.round(0.02 * sampleRate)) return
    const s = new mb.AudioSample({
      data: new Float32Array(frames * channels),
      format: 'f32-planar',
      numberOfChannels: channels,
      sampleRate,
      timestamp: from,
    })
    await audio.add(s)
    s.close()
  }

  for (const clip of clips) {
    if (canceled) throw new Error('canceled')
    const start = offset
    const end = start + clip.info.duration
    const input = new mb.Input({ formats: mb.ALL_FORMATS, source: new mb.BlobSource(clip.file) })
    try {
      const track = await input.getPrimaryVideoTrack()
      if (!track) throw new UnsupportedMediaError(clip.file.name)
      const sink = new mb.CanvasSink(track, { rotation: ((track.rotation + opts.rotate) % 360) as Rotate, poolSize: 2 })

      const drawVideo = async () => {
        for await (const frame of sink.canvases()) {
          if (canceled) return
          const src = frame.canvas as CanvasImageSource & { width: number; height: number }
          const at = placeFrame(src.width, src.height, width, height, cover)
          ctx.fillStyle = '#000'
          ctx.fillRect(0, 0, width, height)
          ctx.drawImage(src, at.x, at.y, at.w, at.h)
          await video.add(start + frame.timestamp, frame.duration)
          onProgress((start + Math.min(frame.timestamp, clip.info.duration)) / total)
        }
      }

      let audioEnd = start
      const drawAudio = async () => {
        if (!audio || !clip.info.audio) return
        const conversion = await mb.Conversion.init({
          input,
          output: new mb.Output({ format: new mb.WavOutputFormat(), target: new mb.NullTarget() }),
          tracks: 'primary',
          video: { discard: true },
          audio: {
            numberOfChannels: channels,
            sampleRate,
            codec: 'pcm-s16',
            forceTranscode: true,
            process: async (sample) => {
              // Keep the clip's audio inside its own slot so the next clip stays in sync.
              if (start + sample.timestamp < end) {
                const copy = sample.clone()
                copy.setTimestamp(start + sample.timestamp)
                await audio.add(copy)
                copy.close()
                audioEnd = Math.max(audioEnd, start + sample.timestamp + sample.duration)
              }
              // Hand it on too: an output without samples refuses to finalize.
              return sample
            },
          },
          showWarnings: false,
        })
        if (!conversion.isValid) return
        current = conversion
        await conversion.execute()
      }

      await Promise.all([drawVideo(), drawAudio()])
      if (canceled) throw new Error('canceled')
      // A clip with no (or shorter) sound: fill its slot with silence so audio stays aligned.
      if (audio) await silence(audioEnd, end)
    } finally {
      input.dispose()
    }
    offset = end
  }

  video.close()
  audio?.close()
  await output.finalize()
  const buffer = (output.target as InstanceType<typeof mb.BufferTarget>).buffer
  if (!buffer) throw new Error('empty output')
  return { blob: new Blob([buffer], { type: 'video/mp4' }), duration: offset, width, height }
}
