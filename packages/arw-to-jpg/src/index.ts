// The headless API. The source lives with the site (src/tools/arw-to-jpg/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  NotRawError,
  RAW_EXTENSIONS,
  isRaw,
  canDecodeFully,
  decodeRaw,
  embeddedJpeg,
  type RawSettings,
  type RawDecoded,
} from '@/tools/arw-to-jpg/raw'
