// The headless API. The source lives with the site (src/tools/convert-excel/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  UnreadableFileError,
  typed,
  readAny,
  toCsv,
  toJsonRows,
  convertTables,
  type Out,
  type Separator,
} from '@/tools/convert-excel/convert'
export { type Value, type Table } from '@/tools/merge-excel/table'
export { type OutSheet } from '@/tools/merge-excel/io'
