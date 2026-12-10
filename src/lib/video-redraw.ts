// Re-renders every frame of a video onto a canvas of a new size (reframing,
// burned-in captions) while the sound goes along as it is, or AAC when the
// source's codec doesn't fit MP4. Built on convertMedia's `process` hook.

import { convertMedia, ensureAudioEncoder, NoEncoderError } from '@/lib/media'

export interface RedrawJob {
  file: File
  width: number
  height: number
  /** Draws one frame. `frame` is the source frame, upright, at its display size. */
  draw: (ctx: CanvasRenderingContext2D, frame: CanvasImageSource, fw: number, fh: number, time: number) => void
  onProgress: (p: number) => void
  onStart?: (cancel: () => void) => void
}

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2)

export async function redrawVideo(job: RedrawJob): Promise<Blob> {
  const W = even(job.width)
  const H = even(job.height)
  if (!(await ensureAudioEncoder('aac'))) throw new NoEncoderError('audio')
  const out = document.createElement('canvas')
  out.width = W
  out.height = H
  const ctx = out.getContext('2d')!
  const frame = document.createElement('canvas')
  const fctx = frame.getContext('2d')!
  return convertMedia({
    file: job.file,
    format: (mb, toDisk) => new mb.Mp4OutputFormat({ fastStart: toDisk ? false : 'in-memory' }),
    mimeType: 'video/mp4',
    video: async (mb) => {
      const codec = await mb.getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], { width: W, height: H })
      if (!codec) throw new NoEncoderError('video')
      return {
        codec,
        forceTranscode: true,
        processedWidth: W,
        processedHeight: H,
        process: (sample) => {
          const fw = sample.displayWidth
          const fh = sample.displayHeight
          if (frame.width !== fw || frame.height !== fh) {
            frame.width = fw
            frame.height = fh
          }
          // draw() applies the sample's rotation, so phone videos come out upright.
          sample.draw(fctx, 0, 0, fw, fh)
          job.draw(ctx, frame, fw, fh, sample.timestamp)
          return out
        },
      }
    },
    onProgress: job.onProgress,
    onStart: job.onStart,
  })
}
