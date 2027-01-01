// The headless API. The source lives with the site (src/tools/uji-validitas-dan-reliabilitas/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  rCrit,
  parseGrid,
} from '@/lib/stats'
export {
  cronbach,
  analyse,
  alphaLabel,
  type ItemResult,
} from '@/tools/uji-validitas-dan-reliabilitas/valid'
