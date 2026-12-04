// The headless API. The source lives with the site (src/tools/merge-excel/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseCsv,
  toCsv,
  toTable,
  mergeTables,
  valueLabel,
  splitByColumn,
  sheetNames,
  fileNames,
  type Value,
  type Table,
  type Merged,
  type MergeOptions,
  type Group,
} from '@/tools/merge-excel/table'
export {
  UnreadableFileError,
  readFile,
  buildWorkbook,
  buildCsv,
  buildZip,
  type LoadedFile,
  type OutSheet,
} from '@/tools/merge-excel/io'
