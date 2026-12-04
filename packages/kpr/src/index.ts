// The headless API. The source lives with the site (src/tools/kpr/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  MAX_YEARS,
  buildMortgage,
  maxPrice,
  mortgageCsv,
  type MortgageInput,
  type Row,
  type YearRow,
  type Mortgage,
} from '@/tools/kpr/mortgage'
