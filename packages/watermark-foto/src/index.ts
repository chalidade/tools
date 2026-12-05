// The headless API. The source lives with the site (src/tools/watermark-foto/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  POSITIONS,
  placeMarks,
  fitSize,
  type Position,
  type Placement,
  type LayoutOpts,
} from '@/tools/watermark-foto/layout'
export {
  renderMarked,
  type MarkOpts,
  type Logo,
} from '@/tools/watermark-foto/render'
export {
  outputType,
  loadLogo,
  processPhoto,
  type ProcessOpts,
} from '@/tools/watermark-foto/process'
