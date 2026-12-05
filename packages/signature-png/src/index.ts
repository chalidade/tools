// The headless API. The source lives with the site (src/tools/signature-png/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  hexToRgb,
  luminance,
  removeSpecks,
  extractInk,
  inkBounds,
  type InkOptions,
} from '@/tools/signature-png/ink'
