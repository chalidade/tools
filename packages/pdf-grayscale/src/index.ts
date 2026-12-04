// The headless API. The source lives with the site (src/tools/pdf-grayscale/),
// so the tool on lab.covatom.com and this package are the same code.
// Heavy libraries (pdf-lib, pdf.js, qpdf…) load on first use, not on import.

export { isPdfFile, LockedPdfError } from '@/lib/pdf-doc'
export {
  convertPixels,
  DPI_VALUES,
  grayscalePdf,
  type GrayMode,
  type GrayOptions,
} from '@/tools/pdf-grayscale/gray'
