// The headless API. The source lives with the site (src/tools/daftar-hadir/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseNames,
  roster,
  tablePdf,
  tableXlsx,
  type Table,
  type Paper,
} from '@/tools/daftar-hadir/sheet'
