// The headless API. The source lives with the site (src/tools/scan/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  solveLinear,
  homography,
  applyH,
  outputSize,
  warpQuad,
  defaultQuad,
  quadArea,
  isConvex,
  detectDocument,
  applyScanMode,
  type Pt,
  type Quad,
  type Rgba,
  type ScanMode,
} from '@/tools/scan/geometry'
