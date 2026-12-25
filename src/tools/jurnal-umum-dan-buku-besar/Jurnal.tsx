import { useState } from 'react'
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Double-entry bookkeeping: a chart of accounts, journal entries that must
// balance, the general ledger per account with running balances, and the
// trial balance, exported to Excel.

type Type = 'aset' | 'liabilitas' | 'ekuitas' | 'pendapatan' | 'beban'
interface Account {
  code: string
  name: string
  type: Type
}
interface Line {
  acc: string
  debit: number
  credit: number
}
interface Entry {
  id: string
  date: string
  desc: string
  ref: string
  lines: Line[]
}
interface Book {
  accounts: Account[]
  entries: Entry[]
}

const DEBIT_NORMAL: Record<Type, boolean> = { aset: true, beban: true, liabilitas: false, ekuitas: false, pendapatan: false }
const TYPES: Record<Type, [string, string]> = { aset: ['Aset', 'Asset'], liabilitas: ['Liabilitas', 'Liability'], ekuitas: ['Ekuitas', 'Equity'], pendapatan: ['Pendapatan', 'Revenue'], beban: ['Beban', 'Expense'] }
const COA: Account[] = [
  { code: '1-101', name: 'Kas', type: 'aset' },
  { code: '1-102', name: 'Bank', type: 'aset' },
  { code: '1-103', name: 'Piutang usaha', type: 'aset' },
  { code: '1-104', name: 'Persediaan', type: 'aset' },
  { code: '1-201', name: 'Peralatan', type: 'aset' },
  { code: '1-202', name: 'Akumulasi penyusutan peralatan', type: 'aset' },
  { code: '2-101', name: 'Utang usaha', type: 'liabilitas' },
  { code: '2-102', name: 'Utang pajak', type: 'liabilitas' },
  { code: '3-101', name: 'Modal pemilik', type: 'ekuitas' },
  { code: '3-102', name: 'Prive', type: 'ekuitas' },
  { code: '4-101', name: 'Pendapatan usaha', type: 'pendapatan' },
  { code: '5-101', name: 'Harga pokok penjualan', type: 'beban' },
  { code: '5-201', name: 'Beban gaji', type: 'beban' },
  { code: '5-202', name: 'Beban sewa', type: 'beban' },
  { code: '5-203', name: 'Beban listrik & air', type: 'beban' },
  { code: '5-204', name: 'Beban penyusutan', type: 'beban' },
]
const blankLine = (): Line => ({ acc: '', debit: 0, credit: 0 })

export default function Jurnal() {
  const t = useT()
  const [b, setB] = useSaved<Book>('jurnal-umum-dan-buku-besar', () => ({ accounts: COA, entries: [] }))
  const [tab, setTab] = useState<'jurnal' | 'besar' | 'neraca' | 'akun'>('jurnal')
  const [e, setE] = useState<Entry>({ id: '', date: todayIso(), desc: '', ref: '', lines: [blankLine(), blankLine()] })
  const [acc, setAcc] = useState(COA[0].code)
  const [na, setNa] = useState<Account>({ code: '', name: '', type: 'aset' })
  const name = (code: string) => b.accounts.find((a) => a.code === code)?.name ?? code
  const dr = e.lines.reduce((a, l) => a + l.debit, 0)
  const cr = e.lines.reduce((a, l) => a + l.credit, 0)
  const balanced = dr > 0 && Math.abs(dr - cr) < 0.5 && e.lines.every((l) => !(l.debit || l.credit) || l.acc)
  const sorted = [...b.entries].sort((x, y) => x.date.localeCompare(y.date))
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: '2-digit', month: 'short', year: 'numeric' })
  const setLine = (i: number, p: Partial<Line>) => setE({ ...e, lines: e.lines.map((l, j) => (j === i ? { ...l, ...p } : l)) })

  const totals = (code: string) => {
    let d = 0
    let c = 0
    for (const x of b.entries) for (const l of x.lines) if (l.acc === code) { d += l.debit; c += l.credit }
    return { d, c }
  }
  const trial = b.accounts.map((a) => {
    const { d, c } = totals(a.code)
    const bal = d - c
    return { ...a, debit: bal > 0 ? bal : 0, credit: bal < 0 ? -bal : 0 }
  }).filter((a) => a.debit || a.credit)
  const tbD = trial.reduce((s, a) => s + a.debit, 0)
  const tbC = trial.reduce((s, a) => s + a.credit, 0)
  const income = trial.filter((a) => a.type === 'pendapatan').reduce((s, a) => s + a.credit - a.debit, 0) - trial.filter((a) => a.type === 'beban').reduce((s, a) => s + a.debit - a.credit, 0)

  const save = () => {
    if (!balanced) return
    const x = { ...e, id: e.id || rowId(), lines: e.lines.filter((l) => l.acc && (l.debit || l.credit)) }
    setB({ ...b, entries: e.id ? b.entries.map((y) => (y.id === e.id ? x : y)) : [...b.entries, x] })
    setE({ id: '', date: e.date, desc: '', ref: '', lines: [blankLine(), blankLine()] })
  }
  const ledger = (code: string) => {
    const a = b.accounts.find((x) => x.code === code)
    const sign = a && DEBIT_NORMAL[a.type] ? 1 : -1
    let run = 0
    return sorted.flatMap((x) => x.lines.filter((l) => l.acc === code).map((l) => { run += sign * (l.debit - l.credit); return { date: x.date, desc: x.desc, ref: x.ref, debit: l.debit, credit: l.credit, bal: run } }))
  }
  const excel = () =>
    saveXlsx(`jurnal-${todayIso()}.xlsx`, [
      { name: t('Jurnal umum', 'Journal'), rows: [[t('Tanggal', 'Date'), t('Bukti', 'Ref'), t('Keterangan', 'Description'), t('Akun', 'Account'), 'Debit', t('Kredit', 'Credit')], ...sorted.flatMap((x) => x.lines.map((l, i) => [i ? '' : x.date, i ? '' : x.ref, i ? '' : x.desc, `${l.acc} ${name(l.acc)}`, l.debit || null, l.credit || null]))], money: [4, 5] },
      ...b.accounts.filter((a) => trial.some((x) => x.code === a.code)).map((a) => ({ name: `${a.code} ${a.name}`.slice(0, 31).replace(/[\\/?*[\]:]/g, ' '), rows: [[t('Tanggal', 'Date'), t('Keterangan', 'Description'), 'Debit', t('Kredit', 'Credit'), t('Saldo', 'Balance')], ...ledger(a.code).map((r) => [r.date, r.desc, r.debit || null, r.credit || null, r.bal])], money: [2, 3, 4] })),
      { name: t('Neraca saldo', 'Trial balance'), rows: [[t('Kode', 'Code'), t('Akun', 'Account'), 'Debit', t('Kredit', 'Credit')], ...trial.map((a) => [a.code, a.name, a.debit || null, a.credit || null]), ['', 'Total', tbD, tbC]], money: [2, 3] },
    ])
  const cell = 'px-2 py-1'

  return (
    <div className="space-y-5">
      <Segmented label={t('Menu', 'Menu')} value={tab} onChange={setTab} options={[{ value: 'jurnal', label: t('Jurnal umum', 'Journal') }, { value: 'besar', label: t('Buku besar', 'Ledger') }, { value: 'neraca', label: t('Neraca saldo', 'Trial balance') }, { value: 'akun', label: t('Daftar akun', 'Accounts') }]} />

      {tab === 'jurnal' && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-xl border p-3">
            <div className="grid grid-cols-[auto_1fr_8rem] gap-2">
              <input type="date" className={`${inputCls} py-1.5`} value={e.date} onChange={(x) => setE({ ...e, date: x.target.value })} aria-label={t('Tanggal', 'Date')} />
              <input className={`${inputCls} py-1.5`} value={e.desc} placeholder={t('Keterangan transaksi', 'Description')} onChange={(x) => setE({ ...e, desc: x.target.value })} />
              <input className={`${inputCls} py-1.5`} value={e.ref} placeholder={t('No. bukti', 'Ref no.')} onChange={(x) => setE({ ...e, ref: x.target.value })} />
            </div>
            {e.lines.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_7rem_7rem_auto] gap-2 sm:grid-cols-[1fr_10rem_10rem_auto]">
                <select className={`${inputCls} py-1.5 text-sm ${l.credit && !l.debit ? 'pl-8' : ''}`} value={l.acc} onChange={(x) => setLine(i, { acc: x.target.value })} aria-label={t('Akun', 'Account')}>
                  <option value="">{t('Pilih akun…', 'Account…')}</option>
                  {b.accounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
                </select>
                <input inputMode="decimal" className={`${inputCls} py-1.5 text-right text-sm`} value={l.debit || ''} placeholder="Debit" onChange={(x) => setLine(i, { debit: num(x.target.value), credit: num(x.target.value) ? 0 : l.credit })} />
                <input inputMode="decimal" className={`${inputCls} py-1.5 text-right text-sm`} value={l.credit || ''} placeholder={t('Kredit', 'Credit')} onChange={(x) => setLine(i, { credit: num(x.target.value), debit: num(x.target.value) ? 0 : l.debit })} />
                <button type="button" onClick={() => setE({ ...e, lines: e.lines.filter((_, j) => j !== i) })} disabled={e.lines.length <= 2} aria-label={t('Hapus baris', 'Remove line')} className="text-muted-foreground hover:text-red-500 disabled:opacity-30"><Trash2 className="size-3.5" /></button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <button type="button" onClick={() => setE({ ...e, lines: [...e.lines, blankLine()] })} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"><Plus className="size-3.5" />{t('Baris', 'Line')}</button>
              <span className={`ml-auto tabular-nums ${balanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>D {rp(dr)} · K {rp(cr)}{!balanced && dr + cr > 0 ? ` · ${t('selisih', 'off by')} ${rp(Math.abs(dr - cr))}` : ''}</span>
              <button type="button" onClick={save} disabled={!balanced} className="h-9 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50">{e.id ? t('Simpan perubahan', 'Save changes') : t('Posting', 'Post')}</button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground"><tr><th className={cell}>{t('Tanggal', 'Date')}</th><th className={cell}>{t('Keterangan / akun', 'Description / account')}</th><th className={`${cell} text-right`}>Debit</th><th className={`${cell} text-right`}>{t('Kredit', 'Credit')}</th><th /></tr></thead>
              <tbody>
                {sorted.map((x) => [
                  <tr key={x.id} className="border-t bg-muted/30"><td className={cell}>{fmtD(x.date)}</td><td className={cell} colSpan={3}><b>{x.desc}</b> {x.ref && <span className="text-xs text-muted-foreground">#{x.ref}</span>}</td><td className={`${cell} whitespace-nowrap text-right`}><button type="button" onClick={() => setE(x)} className="text-xs underline">{t('Ubah', 'Edit')}</button> <button type="button" onClick={() => confirm(t('Hapus jurnal ini?', 'Delete this entry?')) && setB({ ...b, entries: b.entries.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="ml-1 align-middle text-muted-foreground hover:text-red-500"><Trash2 className="inline size-3.5" /></button></td></tr>,
                  ...x.lines.map((l, i) => <tr key={`${x.id}-${i}`}><td /><td className={`${cell} ${l.credit ? 'pl-8' : ''}`}>{l.acc} {name(l.acc)}</td><td className={`${cell} text-right tabular-nums`}>{l.debit ? rp(l.debit) : ''}</td><td className={`${cell} text-right tabular-nums`}>{l.credit ? rp(l.credit) : ''}</td><td /></tr>),
                ])}
                {!sorted.length && <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">{t('Belum ada jurnal.', 'No entries yet.')}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'besar' && (
        <div className="space-y-3">
          <select className={inputCls} value={acc} onChange={(x) => setAcc(x.target.value)} aria-label={t('Akun', 'Account')}>{b.accounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}</select>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground"><tr><th className={cell}>{t('Tanggal', 'Date')}</th><th className={cell}>{t('Keterangan', 'Description')}</th><th className={`${cell} text-right`}>Debit</th><th className={`${cell} text-right`}>{t('Kredit', 'Credit')}</th><th className={`${cell} text-right`}>{t('Saldo', 'Balance')}</th></tr></thead>
              <tbody>{ledger(acc).map((r, i) => <tr key={i} className="border-t tabular-nums"><td className={cell}>{fmtD(r.date)}</td><td className={cell}>{r.desc}</td><td className={`${cell} text-right`}>{r.debit ? rp(r.debit) : ''}</td><td className={`${cell} text-right`}>{r.credit ? rp(r.credit) : ''}</td><td className={`${cell} text-right font-medium`}>{rp(r.bal)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'neraca' && (
        <div className="space-y-3">
          <Stats cols={3}>
            <Stat label={t('Total debit', 'Total debit')} value={rp(tbD)} />
            <Stat label={t('Total kredit', 'Total credit')} value={rp(tbC)} tone={Math.abs(tbD - tbC) < 1 ? 'good' : 'bad'} />
            <Stat label={t('Laba (rugi) berjalan', 'Current profit (loss)')} value={rp(income)} tone={income >= 0 ? 'good' : 'bad'} />
          </Stats>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground"><tr><th className={cell}>{t('Kode', 'Code')}</th><th className={cell}>{t('Akun', 'Account')}</th><th className={`${cell} text-right`}>Debit</th><th className={`${cell} text-right`}>{t('Kredit', 'Credit')}</th></tr></thead>
              <tbody>{trial.map((a) => <tr key={a.code} className="border-t tabular-nums"><td className={cell}>{a.code}</td><td className={cell}>{a.name}</td><td className={`${cell} text-right`}>{a.debit ? rp(a.debit) : ''}</td><td className={`${cell} text-right`}>{a.credit ? rp(a.credit) : ''}</td></tr>)}</tbody>
              <tfoot><tr className="border-t-2 font-semibold tabular-nums"><td className={cell} colSpan={2}>Total</td><td className={`${cell} text-right`}>{rp(tbD)}</td><td className={`${cell} text-right`}>{rp(tbC)}</td></tr></tfoot>
            </table>
          </div>
        </div>
      )}

      {tab === 'akun' && (
        <div className="space-y-3">
          <ul className="divide-y rounded-xl border text-sm">
            {b.accounts.map((a) => <li key={a.code} className="flex items-center gap-2 p-2"><span className="w-16 font-mono text-xs">{a.code}</span><span className="flex-1">{a.name}</span><span className="text-xs text-muted-foreground">{t(...TYPES[a.type])}</span><button type="button" disabled={b.entries.some((x) => x.lines.some((l) => l.acc === a.code))} onClick={() => setB({ ...b, accounts: b.accounts.filter((x) => x.code !== a.code) })} aria-label={t('Hapus akun', 'Delete account')} className="text-muted-foreground hover:text-red-500 disabled:opacity-30"><Trash2 className="size-3.5" /></button></li>)}
          </ul>
          <div className="grid grid-cols-[6rem_1fr_9rem_auto] gap-2">
            <input className={`${inputCls} py-1.5`} placeholder={t('Kode', 'Code')} value={na.code} onChange={(x) => setNa({ ...na, code: x.target.value })} />
            <input className={`${inputCls} py-1.5`} placeholder={t('Nama akun', 'Account name')} value={na.name} onChange={(x) => setNa({ ...na, name: x.target.value })} />
            <select className={`${inputCls} py-1.5`} value={na.type} onChange={(x) => setNa({ ...na, type: x.target.value as Type })} aria-label={t('Jenis', 'Type')}>{(Object.keys(TYPES) as Type[]).map((k) => <option key={k} value={k}>{t(...TYPES[k])}</option>)}</select>
            <button type="button" onClick={() => na.code.trim() && na.name.trim() && !b.accounts.some((a) => a.code === na.code.trim()) && (setB({ ...b, accounts: [...b.accounts, { ...na, code: na.code.trim(), name: na.name.trim() }].sort((x, y) => x.code.localeCompare(y.code)) }), setNa({ code: '', name: '', type: na.type }))} aria-label={t('Tambah akun', 'Add account')} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
          </div>
        </div>
      )}
      <button type="button" onClick={excel} disabled={!b.entries.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />{t('Excel (jurnal, buku besar, neraca saldo)', 'Excel (journal, ledger, trial balance)')}</button>
      <Note>{t('Saldo buku besar mengikuti saldo normal akun (aset dan beban di debit, lainnya di kredit). Data tersimpan di perangkat ini; simpan Excel sebagai cadangan.', 'Ledger balances follow each account’s normal side (assets and expenses debit, the rest credit). Data stays on this device; keep an Excel copy as a backup.')}</Note>
    </div>
  )
}
