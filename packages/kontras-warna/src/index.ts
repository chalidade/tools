// The headless API. The source lives with the site (src/tools/kontras-warna/),
// so the tool on toowl.my.id and this package are the same code.

export {
  LEVELS,
  rounded,
  ratioOf,
  formatRatio,
  nearestPassing,
} from '@/tools/kontras-warna/contrast'
export {
  toHex,
  parseColor,
  type RGB,
} from '@/tools/color-picker/color'
