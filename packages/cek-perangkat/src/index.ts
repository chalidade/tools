// The headless API. The source lives with the site (src/tools/cek-perangkat/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  buildSummary,
  keyLabel,
  coverage,
  cellAt,
  type Verdict,
  type SummaryRow,
  type SummaryLabels,
} from '@/tools/cek-perangkat/summary'
