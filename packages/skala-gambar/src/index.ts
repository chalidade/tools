// The headless API. The source lives with the site (src/tools/skala-gambar/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  SCALES,
  UNITS,
  PAPERS,
  toPaper,
  toReal,
  nearestScale,
  fitScale,
  type Unit,
  type Paper,
} from '@/tools/skala-gambar/scale'
