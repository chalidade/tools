// Group cash books (RT, class, office) and arisan, kept in IndexedDB on this
// device. Dues are ticked per member per period; arisan draws reuse the
// fair-draw logic from Undian.

import { localStore, newId } from '@/lib/local-store'
import type { DrawEntry } from '@/tools/undian/draw'

export type Kind = 'kas' | 'arisan'
export type Period = 'bulan' | 'minggu'

export interface CashEntry {
  id: string
  date: string
  type: 'in' | 'out'
  amount: number
  note: string
}

export interface Group {
  id: string
  createdAt: number
  name: string
  kind: Kind
  members: string[]
  dues: number
  period: Period
  /** Period key → members who paid. */
  paid: Record<string, string[]>
  cash: CashEntry[]
  draws: DrawEntry[]
}

const store = localStore<Group>('tools-kas')
export const listGroups = store.list
export const saveGroup = store.save
export const deleteGroup = store.remove
export { newId }

/** ISO week key "2026-W49" for a date. */
export function weekKey(d: Date) {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = x.getUTCDay() || 7
  x.setUTCDate(x.getUTCDate() + 4 - dayNum)
  const y = x.getUTCFullYear()
  const week = Math.ceil(((x.getTime() - Date.UTC(y, 0, 1)) / 86_400_000 + 1) / 7)
  return `${y}-W${String(week).padStart(2, '0')}`
}

export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export const periodKey = (p: Period, d = new Date()) => (p === 'bulan' ? monthKey(d) : weekKey(d))

/** The period before/after `key`. */
export function shiftPeriod(p: Period, key: string, by: number) {
  if (p === 'bulan') {
    const [y, m] = key.split('-').map(Number)
    return monthKey(new Date(y, m - 1 + by, 1))
  }
  const [y, w] = key.split('-W').map(Number)
  // Monday of ISO week 1 is the Monday of the week holding 4 January.
  const jan4 = new Date(y, 0, 4)
  const monday = new Date(y, 0, 4 - ((jan4.getDay() || 7) - 1) + (w - 1) * 7 + by * 7)
  return weekKey(monday)
}

export function periodLabel(p: Period, key: string, loc: string) {
  if (p === 'bulan') return new Date(`${key}-01T00:00:00`).toLocaleDateString(loc, { month: 'long', year: 'numeric' })
  return key.replace('-W', loc.startsWith('id') ? ' minggu ke-' : ' week ')
}

export function totals(g: Group) {
  const dues = Object.values(g.paid).reduce((s, names) => s + names.filter((n) => g.members.includes(n)).length * g.dues, 0)
  let cin = 0
  let cout = 0
  for (const c of g.cash) {
    if (c.type === 'in') cin += c.amount
    else cout += c.amount
  }
  return { dues, cashIn: cin, cashOut: cout, balance: g.kind === 'kas' ? dues + cin - cout : cin - cout }
}

/** WhatsApp-ready report for one period. */
export function report(g: Group, key: string, loc: string, rupiah: (n: number) => string, t: (id: string, en: string) => string) {
  const paid = new Set(g.paid[key] ?? [])
  const yes = g.members.filter((m) => paid.has(m))
  const no = g.members.filter((m) => !paid.has(m))
  const tot = totals(g)
  const lines = [`*${g.name}*`, `${t('Laporan', 'Report')} ${periodLabel(g.period, key, loc)}`, '']
  lines.push(`${t('Iuran', 'Dues')} ${rupiah(g.dues)} / ${g.period === 'bulan' ? t('bulan', 'month') : t('minggu', 'week')}`)
  lines.push(`✅ ${t('Sudah bayar', 'Paid')} (${yes.length}): ${yes.join(', ') || '-'}`)
  lines.push(`⏳ ${t('Belum bayar', 'Not yet')} (${no.length}): ${no.join(', ') || '-'}`)
  lines.push(`${t('Terkumpul periode ini', 'Collected this period')}: ${rupiah(yes.length * g.dues)}`)
  if (g.kind === 'arisan') {
    const win = [...g.draws].reverse().find((d) => d.at && periodKeyOf(g, d.at) === key)
    if (win) lines.push(`🎉 ${t('Pemenang arisan', 'Arisan winner')}: ${win.name}`)
  }
  const inPeriod = g.cash.filter((c) => periodKey(g.period, new Date(`${c.date}T00:00:00`)) === key)
  if (inPeriod.length) {
    lines.push('', t('Kas masuk/keluar:', 'Cash in/out:'))
    for (const c of inPeriod) lines.push(`${c.type === 'in' ? '+' : '−'} ${rupiah(c.amount)} ${c.note}`)
  }
  if (g.kind === 'kas') lines.push('', `*${t('Saldo kas', 'Cash balance')}: ${rupiah(tot.balance)}*`)
  return lines.join('\n')
}

const periodKeyOf = (g: Group, at: number) => periodKey(g.period, new Date(at))
