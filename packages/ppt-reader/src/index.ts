// The headless API. The source lives with the site (src/tools/reader/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  DOC_KINDS,
  ACCEPT,
  detectDocument,
  acceptAll,
  type DocKind,
  type Detected,
} from '@/tools/reader/detect'
