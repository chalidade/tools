// The headless API. The source lives with the site (src/tools/catatan-keuangan/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  defaultSettings,
  monthOf,
  summarize,
  walletBalances,
  lastMonths,
  type TxType,
  type Tx,
  type Settings,
  type MonthSummary,
} from '@/tools/catatan-keuangan/books'
export {
  parseAmount,
  parseReceipt,
  type ReceiptGuess,
} from '@/tools/catatan-keuangan/receipt'
