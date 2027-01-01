// The headless API. The source lives with the site (src/tools/uji-statistik-dasar/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseNumbers,
} from '@/lib/stats'
export {
  oneSample,
  paired,
  independent,
  chiSquare,
  correlation,
  strength,
  type TResult,
} from '@/tools/uji-statistik-dasar/tests'
