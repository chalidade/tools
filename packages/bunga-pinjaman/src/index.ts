// The headless API. The source lives with the site (src/tools/bunga-pinjaman/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  RULES_AS_OF,
  OJK_CAP,
  solveRate,
  monthlyOffer,
  dailyOffer,
  type LoanUse,
  type RateBasis,
  type RatePer,
  type MonthlyOffer,
  type Row,
  type Result,
  type DailyOffer,
} from '@/tools/bunga-pinjaman/calc'
