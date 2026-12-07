// The headless API. The source lives with the site (src/tools/epub-to-pdf/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  NotEpubError,
  readEpub,
  type Book,
} from '@/tools/epub-to-pdf/epub'
export {
  readOdt,
} from '@/tools/epub-to-pdf/odt'
