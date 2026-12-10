import { kmeansPalette } from './kmeans'
import type { RGB } from '../color-picker/color'

export interface PaletteJob {
  id: number
  data: Uint8ClampedArray
  k: number
  seed: number
  fixed: RGB[]
}

self.onmessage = (e: MessageEvent<PaletteJob>) => {
  const { id, data, k, seed, fixed } = e.data
  self.postMessage({ id, swatches: kmeansPalette(data, k, seed, fixed) })
}
