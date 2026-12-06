// The headless API. The source lives with the site (src/tools/watermark-ktp/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  watermarkText,
  tileCenters,
  ID_MARK_COLORS,
  drawIdWatermark,
  type IdMarkColor,
  type IdMarkOptions,
} from '@/tools/watermark-ktp/tile'
