import { useState } from 'react'
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num } from '@/components/tool/Form'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Annual leave balances: entitlement per employee (eligible after 12 months
// of service, as in the Manpower Law), carry-over, collective leave days
// (cuti bersama) taken from the allowance, and leave taken in working days.

interface Leave {
  id: string
  from: string
  to: string
  days: number
  note: string
}
interface Emp {
  id: string
  name: string
  joined: string
  quota: number
  carry: number
  leaves: Leave[]
}
interface Book {
  year: number
  bersama: string[] // dates of collective leave cut from the allowance
  emps: Emp[]
}

/** Working days (Mon–Fri) between two dates, inclusive, minus listed holidays. */
function workdays(from: string, to: string, holidays: string[]) {
  let n = 0
  const d = new Date(`${from}T12:00:00`)
  const end = new Date(`${to}T12:00:00`)
  for (let i = 0; d <= end && i < 400; i++) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (d.getDay() % 6 !== 0 && !holidays.includes(iso)) n++
    d.setDate(d.getDate() + 1)
  }
  return n
}

export default function SisaCuti() {
  const t = useT()
  const [b, setB] = useSaved<Book>('sisa-cuti', () => ({ year: new Date().getFullYear(), bersama: [], emps: [] }))
  const [sel, setSel] = useState('')
  const [nl, setNl] = useState({ from: todayIso(), to: todayIso(), note: '' })
  const [bd, setBd] = useState('')
  const cur = b.emps.find((e) => e.id === sel)
  const bersamaYear = b.bersama.filter((d) => d.startsWith(String(b.year)))
  const eligible = (e: Emp) => {
    if (!e.joined) return true
    const j = new Date(`${e.joined}T12:00:00`)
    j.setFullYear(j.getFullYear() + 1)
    return j <= new Date(`${b.year}-12-31T12:00:00`)
  }
  const eligibleFrom = (e: Emp) => {
    const j = new Date(`${e.joined}T12:00:00`)
    j.setFullYear(j.getFullYear() + 1)
    return j.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
  }
  const used = (e: Emp) => e.leaves.filter((l) => l.from.startsWith(String(b.year))).reduce((a, l) => a + l.days, 0)
  const balance = (e: Emp) => (eligible(e) ? e.quota + e.carry - bersamaYear.length - used(e) : 0)
  const upd = (id: string, p: Partial<Emp>) => setB({ ...b, emps: b.emps.map((e) => (e.id === id ? { ...e, ...p } : e)) })
  const addLeave = () => {
    if (!cur || nl.to < nl.from) return
    const days = workdays(nl.from, nl.to, b.bersama)
    upd(cur.id, { leaves: [...cur.leaves, { id: rowId(), ...nl, days }] })
    setNl({ from: todayIso(), to: todayIso(), note: '' })
  }
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
  const excel = () =>
    saveXlsx(`sisa-cuti-${b.year}.xlsx`, [
      { name: String(b.year), rows: [[t('Nama', 'Name'), t('Masuk kerja', 'Joined'), t('Jatah', 'Allowance'), t('Sisa tahun lalu', 'Carried over'), t('Cuti bersama', 'Collective'), t('Terpakai', 'Taken'), t('Sisa', 'Balance')], ...b.emps.map((e) => [e.name, e.joined, eligible(e) ? e.quota : 0, e.carry, eligible(e) ? bersamaYear.length : 0, used(e), balance(e)])] },
      { name: t('Riwayat', 'History'), rows: [[t('Nama', 'Name'), t('Dari', 'From'), t('Sampai', 'To'), t('Hari kerja', 'Workdays'), t('Keterangan', 'Note')], ...b.emps.flatMap((e) => e.leaves.map((l) => [e.name, l.from, l.to, l.days, l.note]))] },
    ])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Tahun', 'Year')} value={String(b.year)} onChange={(v) => setB({ ...b, year: Math.round(num(v)) || b.year })} className="w-28" />
        <button type="button" onClick={excel} disabled={!b.emps.length} className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <div className="space-y-2 rounded-xl border p-3">
        <p className="text-sm font-medium">{t(`Cuti bersama ${b.year} yang memotong jatah (${bersamaYear.length} hari)`, `Collective leave ${b.year} taken from the allowance (${bersamaYear.length} days)`)}</p>
        <div className="flex flex-wrap gap-1.5">
          {bersamaYear.sort().map((d) => <button key={d} type="button" onClick={() => setB({ ...b, bersama: b.bersama.filter((x) => x !== d) })} className="rounded-full border px-2 py-0.5 text-xs" aria-label={t(`Hapus ${d}`, `Remove ${d}`)}>{fmtD(d)} ✕</button>)}
        </div>
        <div className="flex gap-2">
          <input type="date" className={`${inputCls} py-1.5`} value={bd} onChange={(e) => setBd(e.target.value)} aria-label={t('Tanggal cuti bersama', 'Collective leave date')} />
          <button type="button" onClick={() => bd && !b.bersama.includes(bd) && (setB({ ...b, bersama: [...b.bersama, bd] }), setBd(''))} className="h-10 shrink-0 rounded-lg border px-3 text-sm">{t('Tambah', 'Add')}</button>
        </div>
        <p className="text-xs text-muted-foreground">{t('Isi sesuai SKB cuti bersama tahun berjalan dan kebijakan perusahaan (tidak semua perusahaan memotong jatah).', 'Fill in from this year’s official collective leave decree and your company policy (not every company deducts it).')}</p>
      </div>

      <Stats cols={3}>
        <Stat label={t('Karyawan', 'Employees')} value={b.emps.length} />
        <Stat label={t('Total sisa cuti', 'Total balance')} value={`${b.emps.reduce((a, e) => a + balance(e), 0)} ${t('hari', 'days')}`} />
        <Stat label={t('Belum berhak (< 12 bulan)', 'Not yet eligible (< 12 months)')} value={b.emps.filter((e) => !eligible(e)).length} />
      </Stats>

      <ul className="divide-y rounded-xl border text-sm">
        {b.emps.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => setSel(sel === e.id ? '' : e.id)} className="flex w-full items-center justify-between p-3 text-left">
              <span>{e.name || t('(tanpa nama)', '(no name)')}<span className="block text-xs text-muted-foreground">{eligible(e) ? t(`jatah ${e.quota} + sisa ${e.carry} − bersama ${bersamaYear.length} − terpakai ${used(e)}`, `${e.quota} + ${e.carry} carried − ${bersamaYear.length} collective − ${used(e)} taken`) : t(`berhak cuti mulai ${eligibleFrom(e)}`, `eligible from ${eligibleFrom(e)}`)}</span></span>
              <b className={`text-lg tabular-nums ${balance(e) < 0 ? 'text-red-500' : ''}`}>{balance(e)}</b>
            </button>
            {sel === e.id && (
              <div className="space-y-3 border-t bg-muted/30 p-3">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Field label={t('Nama', 'Name')} numeric={false} value={e.name} onChange={(v) => upd(e.id, { name: v })} />
                  <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal masuk kerja', 'Start date')}<input type="date" className={inputCls} value={e.joined} onChange={(x) => upd(e.id, { joined: x.target.value })} /></label>
                  <Field label={t('Jatah per tahun', 'Yearly allowance')} value={String(e.quota)} onChange={(v) => upd(e.id, { quota: num(v) })} />
                  <Field label={t('Sisa tahun lalu', 'Carried over')} value={String(e.carry)} onChange={(v) => upd(e.id, { carry: num(v) })} />
                </div>
                <div className="grid grid-cols-[1fr_1fr_1.5fr_auto] items-end gap-2">
                  <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Dari', 'From')}<input type="date" className={inputCls} value={nl.from} onChange={(x) => setNl({ ...nl, from: x.target.value, to: nl.to < x.target.value ? x.target.value : nl.to })} /></label>
                  <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Sampai', 'To')}<input type="date" className={inputCls} value={nl.to} onChange={(x) => setNl({ ...nl, to: x.target.value })} /></label>
                  <Field label={t(`Keterangan (${workdays(nl.from, nl.to, b.bersama)} hari kerja)`, `Note (${workdays(nl.from, nl.to, b.bersama)} workdays)`)} numeric={false} value={nl.note} onChange={(v) => setNl({ ...nl, note: v })} />
                  <button type="button" onClick={addLeave} aria-label={t('Catat cuti', 'Log leave')} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
                </div>
                <ul className="text-sm">
                  {e.leaves.filter((l) => l.from.startsWith(String(b.year))).map((l) => (
                    <li key={l.id} className="flex items-center gap-2 py-1"><span className="flex-1">{fmtD(l.from)}{l.to !== l.from ? ` – ${fmtD(l.to)}` : ''} · {l.days} {t('hari', 'days')} {l.note && <span className="text-muted-foreground">· {l.note}</span>}</span><button type="button" onClick={() => upd(e.id, { leaves: e.leaves.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>
                  ))}
                </ul>
                <button type="button" onClick={() => confirm(t(`Hapus ${e.name}?`, `Delete ${e.name}?`)) && setB({ ...b, emps: b.emps.filter((x) => x.id !== e.id) })} className="text-sm text-muted-foreground hover:text-red-500">{t('Hapus karyawan', 'Delete employee')}</button>
              </div>
            )}
          </li>
        ))}
        {!b.emps.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada karyawan.', 'No employees yet.')}</li>}
      </ul>
      <button type="button" onClick={() => { const e = { id: rowId(), name: '', joined: '', quota: 12, carry: 0, leaves: [] }; setB({ ...b, emps: [...b.emps, e] }); setSel(e.id) }} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah karyawan', 'Add employee')}</button>
      <Note>{t('Jatah minimal 12 hari kerja setahun setelah 12 bulan bekerja terus-menerus. Hari cuti dihitung Senin–Jumat dan tidak menghitung tanggal cuti bersama yang sudah diisi; libur nasional lain belum dikurangi otomatis. Tersimpan di perangkat ini.', 'At least 12 working days a year after 12 months of continuous service. Leave counts Monday–Friday and skips the collective leave dates you entered; other public holidays are not deducted automatically. Saved on this device.')}</Note>
    </div>
  )
}
