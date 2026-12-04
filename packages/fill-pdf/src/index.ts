// The headless API. The source lives with the site (src/tools/fill-pdf/),
// so the tool on lab.covatom.com and this package are the same code.
// Heavy libraries (pdf-lib, pdf.js, qpdf…) load on first use, not on import.

export { isPdfFile, LockedPdfError } from '@/lib/pdf-doc'
export {
  readForm,
  changed,
  fillForm,
  type FieldKind,
  type FormField,
  type FormValues,
  type FormInfo,
} from '@/tools/fill-pdf/fields'
