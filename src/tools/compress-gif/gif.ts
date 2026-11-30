// GIF compression: the browser's ImageDecoder gives each frame fully composed
// (with its duration); frames are optionally scaled down and thinned, then
// written again with gifenc using fewer colours. Transparency is kept: pixels
// that were transparent stay transparent in every frame.

import { tr } from '@/lib/i18n'

export interface GifOptions {
  /** Output width in px; 0 keeps the original. */
  width: number
  /** Palette size per frame: 256, 128, 64 or 32. */
  colors: number
  /** Keep every n-th frame (1 = all); dropped frames' time goes to the kept one. */
  every: number
}

export interface GifResult {
  blob: Blob
  width: number
  height: number
  frames: number
  sourceFrames: number
}

export const hasImageDecoder = () => typeof ImageDecoder !== 'undefined'

export async function compressGif(file: File, opts: GifOptions, onProgress: (stage: string) => void): Promise<GifResult> {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc')
  const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type: 'image/gif' })
  try {
    await decoder.tracks.ready
    const count = decoder.tracks.selectedTrack?.frameCount ?? 1
    const first = (await decoder.decode({ frameIndex: 0 })).image
    const sw = first.displayWidth
    const sh = first.displayHeight
    first.close()
    const width = opts.width && opts.width < sw ? opts.width : sw
    const height = Math.max(1, Math.round((sh * width) / sw))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.imageSmoothingQuality = 'high'

    const encoder = GIFEncoder()
    let pending: { index: Uint8Array; palette: number[][]; transparent: number; delay: number } | null = null
    const flush = () => {
      if (!pending) return
      // GIF delays are hundredths of a second; browsers treat < 20 ms as 100 ms.
      const delay = Math.max(20, Math.round(pending.delay / 10) * 10)
      encoder.writeFrame(pending.index, width, height, {
        palette: pending.palette,
        delay,
        repeat: 0,
        transparent: pending.transparent >= 0,
        transparentIndex: Math.max(0, pending.transparent),
      })
    }
    let frames = 0
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i })
      const ms = (image.duration ?? 100_000) / 1000
      if (i % opts.every !== 0 && pending) {
        pending.delay += ms
        image.close()
        continue
      }
      onProgress(tr(`Frame ${i + 1}/${count}…`, `Frame ${i + 1}/${count}…`))
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(image, 0, 0, width, height)
      image.close()
      const data = ctx.getImageData(0, 0, width, height).data
      // rgba4444 keeps an alpha channel in the palette, so transparency survives.
      const palette = quantize(data, opts.colors, { format: 'rgba4444', oneBitAlpha: true })
      const index = applyPalette(data, palette, 'rgba4444')
      flush()
      pending = { index, palette, transparent: palette.findIndex((c) => c[3] === 0), delay: ms }
      frames++
    }
    flush()
    encoder.finish()
    return { blob: new Blob([encoder.bytesView() as BlobPart], { type: 'image/gif' }), width, height, frames, sourceFrames: count }
  } finally {
    decoder.close()
  }
}
