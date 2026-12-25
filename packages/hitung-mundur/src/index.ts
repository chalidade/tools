// The headless API. The source lives with the site (src/tools/hitung-mundur/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseAt,
  formatAt,
  remaining,
  nextNewYear,
  nextYearly,
  nextIslamic,
  shareQuery,
  readShared,
  type CountEvent,
  type Remaining,
} from '@/tools/hitung-mundur/countdown'
