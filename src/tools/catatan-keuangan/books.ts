// Income and spending kept in IndexedDB on this device (receipt photos too),
// with categories, wallets and monthly budgets in localStorage.

import { localStore, newId } from '@/lib/local-store'
import { tr } from '@/lib/i18n'

export type TxType = 'in' | 'out'

export interface Tx {
  id: string
  createdAt: number
  /** YYYY-MM-DD */
  date: string
  type: TxType
  amount: number
  category: string
  wallet: string
  note: string
  photo?: Blob
}

export interface Settings {
  categories: Record<TxType, string[]>
  wallets: string[]
  /** Monthly budget per spending category, rupiah. */
  budgets: Record<string, number>
}

/** Starting categories and wallets, in the current language. */
export function defaultSettings(): Settings {
  return {
    categories: {
      out: [
        tr('Makan & minum', 'Food & drinks'),
        tr('Belanja harian', 'Groceries'),
        tr('Transportasi', 'Transport'),
        tr('Tagihan & pulsa', 'Bills & phone'),
        tr('Rumah', 'Home'),
        tr('Kesehatan', 'Health'),
        tr('Pendidikan', 'Education'),
        tr('Hiburan', 'Entertainment'),
        tr('Sedekah & zakat', 'Charity'),
        tr('Cicilan', 'Loan payments'),
        tr('Lainnya', 'Other'),
      ],
      in: [tr('Gaji', 'Salary'), tr('Usaha', 'Business'), tr('Bonus/THR', 'Bonus'), tr('Hadiah', 'Gifts'), tr('Lainnya', 'Other')],
    },
    wallets: [tr('Tunai', 'Cash'), tr('Rekening bank', 'Bank account'), tr('E-wallet', 'E-wallet')],
    budgets: {},
  }
}

const store = localStore<Tx>('tools-catatan-keuangan')
export const listTx = store.list
export const saveTx = store.save
export const deleteTx = store.remove
export { newId }

const KEY = 'catatan-keuangan:settings'

export function loadSettings(): Settings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Settings | null
    if (v?.categories?.in && v.categories.out && Array.isArray(v.wallets)) return { ...v, budgets: v.budgets ?? {} }
  } catch {
    // ignore
  }
  return defaultSettings()
}

/** Stores the starting categories with the first entry, so a later language switch does not rename them. */
export function keepSettings(s: Settings) {
  try {
    if (!localStorage.getItem(KEY)) saveSettings(s)
  } catch {
    // storage blocked
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // storage blocked
  }
}

export const monthOf = (date: string) => date.slice(0, 7)

export interface MonthSummary {
  income: number
  spending: number
  byCategory: Map<string, number>
}

export function summarize(txs: Tx[]): MonthSummary {
  const byCategory = new Map<string, number>()
  let income = 0
  let spending = 0
  for (const t of txs) {
    if (t.type === 'in') income += t.amount
    else {
      spending += t.amount
      byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount)
    }
  }
  return { income, spending, byCategory }
}

/** Balance per wallet over all time. */
export function walletBalances(txs: Tx[]) {
  const m = new Map<string, number>()
  for (const t of txs) m.set(t.wallet, (m.get(t.wallet) ?? 0) + (t.type === 'in' ? t.amount : -t.amount))
  return m
}

/** Income and spending for the last `n` months ending at `month` (YYYY-MM). */
export function lastMonths(txs: Tx[], month: string, n = 6) {
  const [y, m] = month.split('-').map(Number)
  const out: { month: string; income: number; spending: number }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const s = summarize(txs.filter((t) => monthOf(t.date) === key))
    out.push({ month: key, income: s.income, spending: s.spending })
  }
  return out
}
