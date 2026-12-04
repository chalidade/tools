// The headless API. The source lives with the site (src/tools/tabungan/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  MAX_YEARS,
  TAX_RATE,
  monthlyFactor,
  project,
  monthlyForTarget,
  type Params,
  type YearRow,
  type Result,
} from '@/tools/tabungan/savings'
