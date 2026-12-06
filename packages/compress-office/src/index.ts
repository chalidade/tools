// The headless API. The source lives with the site (src/tools/compress-office/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  LEVELS,
  OFFICE_ACCEPT,
  NotOfficeError,
  compressOffice,
  type Level,
  type OfficeResult,
} from '@/tools/compress-office/compress'
