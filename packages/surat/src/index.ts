// The headless API. The source lives with the site (src/tools/surat/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  dayDate,
  TEMPLATES,
  formattedDate,
  headerLine,
  type Pair,
  type Field,
  type Block,
  type Letter,
  type Values,
  type Template,
} from '@/tools/surat/templates'
export {
  letterPdf,
  letterDocx,
} from '@/tools/surat/export'
