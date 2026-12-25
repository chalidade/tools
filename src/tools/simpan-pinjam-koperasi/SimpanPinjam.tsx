import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, Plus, Trash2, Upload, Users } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { readBackup, saveBackup, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { addMonths, schedule, type Method } from './loan'

// Savings and loans for a small cooperative or arisan group: members, their
// principal/compulsory/voluntary savings and withdrawals, and loans with a
// flat, annuity or declining-balance schedule whose instalments are ticked
// off as they are paid. Balances and a summary update as you go; Excel and
// a backup file keep the books outside the browser.

interface Member {
  id: string
  no: string
  name: string
}
type SavKind = 'pokok' | 'wajib' | 'sukarela' | 'tarik'
interface Sav {
  id: string
  member: string
  date: string
  kind: SavKind
  amount: number
}
interface Loan {
  id: string
  member: string
  date: string
  amount: number
  rate: number
  months: number
  method: Method
  paid: Record<number, string>
}
interface Books {
  name: string
  pokok: string
  wajib: string
  members: Member[]
  savings: Sav[]
  loans: Loan[]
}

const KINDS: { value: SavKind; label: [string, string] }[] = [
  { value: 'pokok', label: ['Simpanan pokok', 'Principal savings'] },
  { value: 'wajib', label: ['Simpanan wajib', 'Compulsory savings'] },
  { value: 'sukarela', label: ['Simpanan sukarela', 'Voluntary savings'] },
  { value: 'tarik', label: ['Penarikan sukarela', 'Withdrawal'] },
]
const METHODS: { value: Method; label: [string, string] }[] = [
  { value: 'flat', label: ['Flat', 'Flat'] },
  { value: 'menurun', label: ['Menurun', 'Declining'] },
  { value: 'anuitas', label: ['Anuitas', 'Annuity'] },
]
const KEY = 'simpan-pinjam-koperasi'

export default function SimpanPinjam() {
  const t = useT()
  const [b, setB] = useSaved<Books>(KEY, () => ({ name: '', pokok: '100.000', wajib: '50.000', members: [], savings: [], loans: [] }))
  const [tab, setTab] = useState<'members' | 'savings' | 'loans' | 'summary'>('members')
  const [newName, setNewName] = useState('')
  const [sav, setSav] = useState({ member: '', kind: 'wajib' as SavKind, amount: '', date: todayIso() })
  const [loan, setLoan] = useState({ member: '', amount: '5.000.000', rate: '1,5', months: '10', method: 'flat' as Method, date: todayIso() })
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const name = (id: string) => b.members.find((m) => m.id === id)?.name ?? '?'
  const dt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

  const balance = (id: string, kind?: SavKind) => b.savings.filter((s) => s.member === id && (!kind || s.kind === kind)).reduce((a, s) => a + (s.kind === 'tarik' ? -s.amount : s.amount), 0)
  const sukarela = (id: string) => balance(id, 'sukarela') - b.savings.filter((s) => s.member === id && s.kind === 'tarik').reduce((a, s) => a + s.amount, 0)
  const outstanding = (l: Loan) => {
    const rows = schedule(l.amount, l.rate, l.months, l.method)
    const paidRows = rows.filter((r) => l.paid[r.n])
    return { rows, left: l.amount - paidRows.reduce((a, r) => a + r.principal, 0), interestIn: paidRows.reduce((a, r) => a + r.interest, 0), count: paidRows.length }
  }
  const memberLoan = (id: string) => b.loans.filter((l) => l.member === id).reduce((a, l) => a + outstanding(l).left, 0)
  const totals = {
    pokok: b.savings.filter((s) => s.kind === 'pokok').reduce((a, s) => a + s.amount, 0),
    wajib: b.savings.filter((s) => s.kind === 'wajib').reduce((a, s) => a + s.amount, 0),
    sukarela: b.members.reduce((a, m) => a + sukarela(m.id), 0),
    loans: b.loans.reduce((a, l) => a + outstanding(l).left, 0),
    interest: b.loans.reduce((a, l) => a + outstanding(l).interestIn, 0),
    lent: b.loans.reduce((a, l) => a + l.amount, 0),
  }
  const cash = totals.pokok + totals.wajib + totals.sukarela - totals.loans + totals.interest

  const addMember = () => {
    if (!newName.trim()) return
    const m: Member = { id: rowId(), no: String(b.members.length + 1).padStart(3, '0'), name: newName.trim() }
    const pokok = num(b.pokok)
    setB({ ...b, members: [...b.members, m], savings: pokok > 0 ? [...b.savings, { id: rowId(), member: m.id, date: todayIso(), kind: 'pokok', amount: pokok }] : b.savings })
    setNewName('')
  }
  const addSav = () => {
    const amount = num(sav.amount || (sav.kind === 'wajib' ? b.wajib : sav.kind === 'pokok' ? b.pokok : ''))
    if (!sav.member || !amount) return
    if (sav.kind === 'tarik' && amount > sukarela(sav.member)) return setError(t('Penarikan melebihi saldo simpanan sukarela anggota.', 'The withdrawal is more than the member’s voluntary savings.'))
    setError('')
    setB({ ...b, savings: [{ id: rowId(), member: sav.member, date: sav.date, kind: sav.kind, amount }, ...b.savings] })
    setSav({ ...sav, amount: '' })
  }
  const allWajib = () => {
    const amount = num(b.wajib)
    if (!amount || !b.members.length) return
    setB({ ...b, savings: [...b.members.map((m) => ({ id: rowId(), member: m.id, date: sav.date, kind: 'wajib' as SavKind, amount })), ...b.savings] })
  }
  const preview = schedule(num(loan.amount), num(loan.rate), num(loan.months), loan.method)
  const addLoan = () => {
    if (!loan.member || !num(loan.amount)) return
    setB({ ...b, loans: [{ id: rowId(), member: loan.member, date: loan.date, amount: num(loan.amount), rate: num(loan.rate), months: Math.max(1, Math.round(num(loan.months))), method: loan.method, paid: {} }, ...b.loans] })
  }
  const togglePaid = (l: Loan, n: number) => {
    const paid = { ...l.paid }
    if (paid[n]) delete paid[n]
    else paid[n] = todayIso()
    setB({ ...b, loans: b.loans.map((x) => (x.id === l.id ? { ...x, paid } : x)) })
  }
  const exportXlsx = () =>
    saveXlsx(`koperasi-${todayIso()}.xlsx`, [
      { name: t('Anggota', 'Members'), rows: [['No', t('Nama', 'Name'), t('Pokok', 'Principal'), t('Wajib', 'Compulsory'), t('Sukarela', 'Voluntary'), t('Total simpanan', 'Total savings'), t('Sisa pinjaman', 'Loan balance')], ...b.members.map((m) => [m.no, m.name, balance(m.id, 'pokok'), balance(m.id, 'wajib'), sukarela(m.id), balance(m.id, 'pokok') + balance(m.id, 'wajib') + sukarela(m.id), memberLoan(m.id)])], money: [2, 3, 4, 5, 6] },
      { name: t('Simpanan', 'Savings'), rows: [[t('Tanggal', 'Date'), t('Anggota', 'Member'), t('Jenis', 'Type'), t('Jumlah', 'Amount')], ...b.savings.map((s) => [s.date, name(s.member), t(...KINDS.find((k) => k.value === s.kind)!.label), s.kind === 'tarik' ? -s.amount : s.amount])], money: [3] },
      { name: t('Pinjaman', 'Loans'), rows: [[t('Tanggal', 'Date'), t('Anggota', 'Member'), t('Pokok', 'Principal'), t('Jasa %/bln', 'Rate %/mo'), t('Tenor', 'Months'), t('Metode', 'Method'), t('Angsuran dibayar', 'Paid'), t('Sisa pokok', 'Balance'), t('Jasa diterima', 'Interest received')], ...b.loans.map((l) => { const o = outstanding(l); return [l.date, name(l.member), l.amount, l.rate, l.months, l.method, `${o.count}/${l.months}`, o.left, o.interestIn] })], money: [2, 7, 8] },
    ])
  const restore = async (f: File) => {
    try {
      setB(await readBackup<Books>(KEY, f))
      setError('')
    } catch {
      setError(t('File cadangan tidak cocok untuk alat ini.', 'This backup file is not for this tool.'))
    }
  }
  const memberSel = (v: string, on: (x: string) => void) => (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Anggota', 'Member')}
      <select className={inputCls} value={v} onChange={(e) => on(e.target.value)}><option value="">—</option>{b.members.map((m) => <option key={m.id} value={m.id}>{m.no} · {m.name}</option>)}</select>
    </label>
  )

  return (
    <div className="space-y-5">
      <Stats cols={4}>
        <Stat label={t('Anggota', 'Members')} value={String(b.members.length)} />
        <Stat label={t('Total simpanan', 'Total savings')} value={rp(totals.pokok + totals.wajib + totals.sukarela)} />
        <Stat label={t('Pinjaman beredar', 'Loans outstanding')} value={rp(totals.loans)} />
        <Stat label={t('Kas (perkiraan)', 'Cash (estimate)')} value={rp(cash)} tone={cash < 0 ? 'bad' : undefined} />
      </Stats>
      <Segmented label={t('Bagian', 'Section')} value={tab} onChange={setTab} options={[{ value: 'members', label: t('Anggota', 'Members') }, { value: 'savings', label: t('Simpanan', 'Savings') }, { value: 'loans', label: t('Pinjaman', 'Loans') }, { value: 'summary', label: t('Rekap', 'Summary') }]} />
      {error && <ErrorNote message={error} />}

      {tab === 'members' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('Nama koperasi/kelompok', 'Group name')} numeric={false} value={b.name} onChange={(v) => setB({ ...b, name: v })} />
            <Field label={t('Simpanan pokok (Rp)', 'Principal savings (Rp)')} value={b.pokok} onChange={(v) => setB({ ...b, pokok: v })} hint={t('dicatat saat anggota masuk', 'logged when a member joins')} />
            <Field label={t('Simpanan wajib per bulan (Rp)', 'Monthly compulsory (Rp)')} value={b.wajib} onChange={(v) => setB({ ...b, wajib: v })} />
          </div>
          <div className="flex items-end gap-2">
            <Field label={t('Anggota baru', 'New member')} numeric={false} value={newName} onChange={setNewName} />
            <button type="button" onClick={addMember} className="inline-flex h-10 items-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Tambah', 'Add')}</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">No</th><th>{t('Nama', 'Name')}</th><th className="text-right">{t('Pokok', 'Principal')}</th><th className="text-right">{t('Wajib', 'Compulsory')}</th><th className="text-right">{t('Sukarela', 'Voluntary')}</th><th className="text-right">{t('Sisa pinjaman', 'Loan left')}</th><th /></tr></thead>
              <tbody className="divide-y tabular-nums">
                {b.members.map((m) => (
                  <tr key={m.id}>
                    <td className="py-1">{m.no}</td>
                    <td><input className="w-full bg-transparent outline-none" value={m.name} onChange={(e) => setB({ ...b, members: b.members.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Nama', 'Name')} /></td>
                    <td className="text-right">{rp(balance(m.id, 'pokok'))}</td>
                    <td className="text-right">{rp(balance(m.id, 'wajib'))}</td>
                    <td className="text-right">{rp(sukarela(m.id))}</td>
                    <td className="text-right">{rp(memberLoan(m.id))}</td>
                    <td className="text-right"><button type="button" disabled={b.savings.some((s) => s.member === m.id) || b.loans.some((l) => l.member === m.id)} onClick={() => setB({ ...b, members: b.members.filter((x) => x.id !== m.id) })} aria-label={t('Hapus anggota', 'Delete member')} className="text-muted-foreground hover:text-red-500 disabled:opacity-30" title={t('Anggota dengan transaksi tidak bisa dihapus', 'Members with records can’t be deleted')}><Trash2 className="size-3.5" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'savings' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {memberSel(sav.member, (v) => setSav({ ...sav, member: v }))}
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jenis', 'Type')}<select className={inputCls} value={sav.kind} onChange={(e) => setSav({ ...sav, kind: e.target.value as SavKind })}>{KINDS.map((k) => <option key={k.value} value={k.value}>{t(k.label[0], k.label[1])}</option>)}</select></label>
            <Field label={t('Jumlah (Rp)', 'Amount (Rp)')} value={sav.amount} onChange={(v) => setSav({ ...sav, amount: v })} placeholder={sav.kind === 'wajib' ? b.wajib : sav.kind === 'pokok' ? b.pokok : ''} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={sav.date} onChange={(e) => e.target.value && setSav({ ...sav, date: e.target.value })} /></label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={addSav} className="inline-flex h-10 items-center gap-1 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Catat', 'Record')}</button>
            <button type="button" onClick={allWajib} disabled={!b.members.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Users className="size-4" />{t(`Wajib ${rp(num(b.wajib))} untuk semua anggota`, `Compulsory ${rp(num(b.wajib))} for every member`)}</button>
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {b.savings.slice(0, 200).map((s) => (
              <li key={s.id} className="flex items-center gap-2 p-2">
                <span className="w-28 text-xs text-muted-foreground">{dt(s.date)}</span>
                <span className="flex-1">{name(s.member)} · <span className="text-muted-foreground">{t(...KINDS.find((k) => k.value === s.kind)!.label)}</span></span>
                <span className={`tabular-nums ${s.kind === 'tarik' ? 'text-red-600' : ''}`}>{s.kind === 'tarik' ? '−' : ''}{rp(s.amount)}</span>
                <button type="button" onClick={() => setB({ ...b, savings: b.savings.filter((x) => x.id !== s.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
              </li>
            ))}
            {!b.savings.length && <li className="p-3 text-muted-foreground">{t('Belum ada simpanan.', 'No savings yet.')}</li>}
          </ul>
        </div>
      )}

      {tab === 'loans' && (
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {memberSel(loan.member, (v) => setLoan({ ...loan, member: v }))}
              <Field label={t('Pokok pinjaman (Rp)', 'Loan amount (Rp)')} value={loan.amount} onChange={(v) => setLoan({ ...loan, amount: v })} />
              <Field label={t('Jasa per bulan (%)', 'Rate per month (%)')} value={loan.rate} onChange={(v) => setLoan({ ...loan, rate: v })} />
              <Field label={t('Tenor (bulan)', 'Term (months)')} value={loan.months} onChange={(v) => setLoan({ ...loan, months: v })} />
              <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal cair', 'Date paid out')}<input type="date" className={inputCls} value={loan.date} onChange={(e) => e.target.value && setLoan({ ...loan, date: e.target.value })} /></label>
              <Segmented label={t('Metode', 'Method')} value={loan.method} onChange={(v) => setLoan({ ...loan, method: v })} options={METHODS.map((m) => ({ value: m.value, label: t(m.label[0], m.label[1]) }))} />
            </div>
            <p className="text-sm">{t('Angsuran pertama', 'First instalment')} <b>{rp(preview[0]?.payment ?? 0)}</b>{loan.method === 'menurun' && preview.length > 1 && <> · {t('terakhir', 'last')} <b>{rp(preview[preview.length - 1].payment)}</b></>} · {t('total jasa', 'total interest')} <b>{rp(preview.reduce((a, r) => a + r.interest, 0))}</b></p>
            <button type="button" onClick={addLoan} disabled={!loan.member} className="inline-flex h-10 items-center gap-1 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Plus className="size-4" />{t('Catat pinjaman', 'Record loan')}</button>
          </div>
          {b.loans.map((l) => {
            const o = outstanding(l)
            return (
              <div key={l.id} className="rounded-xl border">
                <button type="button" onClick={() => setOpen(open === l.id ? null : l.id)} className="flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left text-sm">
                  <span><b>{name(l.member)}</b> · {rp(l.amount)} · {l.months} {t('bln', 'mo')} · {String(l.rate).replace('.', ',')}% {t(METHODS.find((m) => m.value === l.method)!.label[0], METHODS.find((m) => m.value === l.method)!.label[1])}</span>
                  <span className="text-xs">{o.count}/{l.months} · {t('sisa', 'left')} <b>{rp(o.left)}</b></span>
                </button>
                {open === l.id && (
                  <div className="border-t p-3">
                    <table className="w-full text-sm">
                      <thead className="text-left text-xs text-muted-foreground"><tr><th>#</th><th>{t('Jatuh tempo', 'Due')}</th><th className="text-right">{t('Pokok', 'Principal')}</th><th className="text-right">{t('Jasa', 'Interest')}</th><th className="text-right">{t('Angsuran', 'Payment')}</th><th className="text-right">{t('Dibayar', 'Paid')}</th></tr></thead>
                      <tbody className="divide-y tabular-nums">
                        {o.rows.map((r) => (
                          <tr key={r.n}><td className="py-1">{r.n}</td><td>{dt(addMonths(l.date, r.n))}</td><td className="text-right">{rp(r.principal)}</td><td className="text-right">{rp(r.interest)}</td><td className="text-right">{rp(r.payment)}</td><td className="text-right"><label className="inline-flex items-center gap-1 text-xs">{l.paid[r.n] && dt(l.paid[r.n])}<input type="checkbox" checked={!!l.paid[r.n]} onChange={() => togglePaid(l, r.n)} aria-label={t(`Angsuran ${r.n} dibayar`, `Instalment ${r.n} paid`)} /></label></td></tr>
                        ))}
                      </tbody>
                    </table>
                    <button type="button" onClick={() => setB({ ...b, loans: b.loans.filter((x) => x.id !== l.id) })} className="mt-2 inline-flex items-center gap-1 text-sm text-red-600"><Trash2 className="size-4" />{t('Hapus pinjaman', 'Delete loan')}</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {tab === 'summary' && (
        <div className="space-y-3">
          <table className="w-full max-w-lg text-sm">
            <tbody className="divide-y tabular-nums">
              <tr><td className="py-1">{t('Simpanan pokok', 'Principal savings')}</td><td className="text-right">{rp(totals.pokok)}</td></tr>
              <tr><td className="py-1">{t('Simpanan wajib', 'Compulsory savings')}</td><td className="text-right">{rp(totals.wajib)}</td></tr>
              <tr><td className="py-1">{t('Simpanan sukarela (bersih)', 'Voluntary savings (net)')}</td><td className="text-right">{rp(totals.sukarela)}</td></tr>
              <tr><td className="py-1">{t('Jasa pinjaman diterima', 'Loan interest received')}</td><td className="text-right">{rp(totals.interest)}</td></tr>
              <tr><td className="py-1">{t('Pinjaman disalurkan', 'Loans paid out')}</td><td className="text-right">{rp(totals.lent)}</td></tr>
              <tr><td className="py-1">{t('Pinjaman beredar (sisa pokok)', 'Loans outstanding')}</td><td className="text-right">{rp(totals.loans)}</td></tr>
              <tr className="font-semibold"><td className="py-1">{t('Kas (perkiraan)', 'Cash (estimate)')}</td><td className="text-right">{rp(cash)}</td></tr>
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground">{t('Kas = simpanan + jasa diterima − sisa pinjaman beredar. Biaya operasional dan pendapatan lain belum termasuk; pakai alat Hitung SHU untuk pembagian akhir tahun.', 'Cash = savings + interest received − loans outstanding. Running costs and other income are not included; use the SHU calculator for the year-end split.')}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportXlsx} disabled={!b.members.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
        <button type="button" onClick={() => saveBackup(KEY, b)} disabled={!b.members.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Download className="size-4" />{t('Cadangkan', 'Back up')}</button>
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Upload className="size-4" />{t('Pulihkan', 'Restore')}</button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = '' }} />
      </div>
      <Note>{t('Buku simpan pinjam tersimpan di peramban perangkat ini. Cadangkan secara berkala dan simpan file-nya di tempat aman; pembukuan resmi koperasi tetap mengikuti AD/ART dan standar akuntansinya.', 'The books stay in this device’s browser. Back up regularly and keep the file safe; a registered cooperative’s official books still follow its bylaws and accounting standards.')}</Note>
    </div>
  )
}
