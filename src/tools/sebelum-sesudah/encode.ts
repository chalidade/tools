// Renders the slider animation to MP4 (Mediabunny/WebCodecs) or GIF (gifenc).

import { NoEncoderError } from '@/lib/media'
import { drawSlider, dividerAt, frameSize, type Pic, type SliderOpts } from './frame'

export async function sliderMp4(before: Pic, after: Pic, o: SliderOpts, loops: number, onProgress: (p: number) => void): Promise<Blob> {
  const mb = await import('mediabunny')
  const { W, H } = frameSize(before, 1080)
  const codec = await mb.getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], { width: W, height: H })
  if (!codec) throw new NoEncoderError('video')
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const fps = 30
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
  const video = new mb.CanvasSource(canvas, { codec, bitrate: mb.QUALITY_HIGH, keyFrameInterval: 2 })
  output.addVideoTrack(video, { frameRate: fps })
  await output.start()
  const frames = Math.round(o.period * loops * fps)
  for (let i = 0; i < frames; i++) {
    const t = i / fps
    drawSlider(ctx, before, after, W, H, dividerAt(t, o.period), o)
    await video.add(t, 1 / fps)
    onProgress((i + 1) / frames)
  }
  video.close()
  await output.finalize()
  return new Blob([output.target.buffer!], { type: 'video/mp4' })
}

/** One sweep, looping forever; smaller and at 15 fps to keep the file light. */
export async function sliderGif(before: Pic, after: Pic, o: SliderOpts, maxSide: number, onProgress: (p: number) => void): Promise<Blob> {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc')
  const { W, H } = frameSize(before, maxSide)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const fps = 15
  const frames = Math.round(o.period * fps)
  const gif = GIFEncoder()
  for (let i = 0; i < frames; i++) {
    drawSlider(ctx, before, after, W, H, dividerAt(i / fps, o.period), o)
    const data = ctx.getImageData(0, 0, W, H).data
    const palette = quantize(data, 256, { format: 'rgb565' })
    gif.writeFrame(applyPalette(data, palette, 'rgb565'), W, H, { palette, delay: Math.round(1000 / fps), repeat: 0 })
    onProgress((i + 1) / frames)
    // Let the progress bar paint.
    if (i % 4 === 0) await new Promise((r) => setTimeout(r))
  }
  gif.finish()
  return new Blob([gif.bytesView() as BlobPart], { type: 'image/gif' })
}
