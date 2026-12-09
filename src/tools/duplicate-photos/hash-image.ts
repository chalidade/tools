// Hashing one photo for the duplicate finder; worker.ts runs it off the main thread.

import { dhash, HASH_H, HASH_W } from './dhash'

/**
 * The 64-bit difference hash of a photo (EXIF rotation applied), plus its
 * size. Works on the main thread and in a worker (OffscreenCanvas).
 */
export async function hashImage(file: Blob): Promise<{ hash: string; width: number; height: number }> {
  const full = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const { width, height } = full
  // Two steps (64×64, then 9×8) average the pixels instead of skipping most of them.
  const mid = new OffscreenCanvas(64, 64)
  const mctx = mid.getContext('2d')!
  mctx.imageSmoothingQuality = 'high'
  mctx.drawImage(full, 0, 0, 64, 64)
  full.close()
  const small = new OffscreenCanvas(HASH_W, HASH_H)
  const sctx = small.getContext('2d', { willReadFrequently: true })!
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(mid, 0, 0, HASH_W, HASH_H)
  const px = sctx.getImageData(0, 0, HASH_W, HASH_H).data
  const gray = new Uint8Array(HASH_W * HASH_H)
  for (let i = 0; i < gray.length; i++) gray[i] = Math.round(0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2])
  return { hash: dhash(gray), width, height }
}
