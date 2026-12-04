// The headless API. The source lives with the site (src/tools/pdf-n-up/),
// so the tool on lab.covatom.com and this package are the same code.
// Heavy libraries (pdf-lib, pdf.js, qpdf…) load on first use, not on import.

export { isPdfFile, LockedPdfError } from '@/lib/pdf-doc'
export {
  PAPER,
  sheetSize,
  cellRects,
  sides,
  nupPdf,
  type Layout,
  type Paper,
  type NupOptions,
  type Cell,
} from '@/tools/pdf-n-up/nup'
