// The headless API. The source lives with the site (src/tools/kode-warna-resistor/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  COLORS,
  byKey,
  roles,
  decode,
  encode,
  series,
  nearestE24,
  formatOhms,
  parseOhms,
  type Color,
  type BandCount,
} from '@/tools/kode-warna-resistor/bands'
