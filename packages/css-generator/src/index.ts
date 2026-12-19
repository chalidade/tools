// The headless API. The source lives with the site (src/tools/css-generator/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  gradientCss,
  withAlpha,
  shadowCss,
  blobRadius,
  randomBlob,
  glassCss,
  harmony,
  shades,
  hex,
  ratio,
  tw,
  type Stop,
  type GradientKind,
  type Shadow,
  type Harmony,
} from '@/tools/css-generator/css'
export { parseColor, type RGB } from '@/tools/color-picker/color'
