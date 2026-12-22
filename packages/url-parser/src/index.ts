// The headless API. The source lives with the site (src/tools/url-parser/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseUrl,
  buildUrl,
  type Parts,
} from '@/tools/url-parser/url'
