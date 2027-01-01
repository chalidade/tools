import { Download, Plus, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { amountWords } from '@/tools/kwitansi/pdf'

// Monthly syahriah (tuition) and infaq book for a TPQ or pesantren: santri
// with their monthly rate (free or reduced for yatim/dhuafa), a July–June
// grid to tick each paid month, infaq and donations in a separate list,
// arrears per santri, money in per month, receipts and Excel.

interface Santri { id: string; name: string; kelas: string; rate: string; note: string }
interface Pay { date: string; amount: number }
interface Infaq { id: string; date: string; from: string; amount: string; note: string }
interface S { tpq: string; bendahara: string; year: number; rate: string; santri: Santri[]; pays: Record<string, Pay>; infaq: Infaq[] }

const startYear = () => { const d = new Date(); return d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1 }
const months = (y: number) => Array.from({ length: 12 }, (_, k) => { const m = (6 + k) % 12; return `${y + (6 + k >= 12 ? 1 : 0)}-${String(m + 1).padStart(2, '0')}` })

export default function Syahriah() {
  const t = useT()
  const [s, setS] = useSaved<S>('syahriah-dan-infaq-santri', () => {
    const y = startYear(), ms = months(y)
    const santri = [['Aisyah Putri', 'Iqro’ 6', '', ''], ['Muhammad Rizki', 'Iqro’ 5', '', ''], ['Zahra Nabila', 'Iqro’ 4', '0', 'Yatim, dibebaskan'], ['Fadil Akbar', 'Al-Qur’an', '25.000', 'Kakak-adik, potongan']].map(([name, kelas, rate, note]) => ({ id: rowId(), name, kelas, rate, note }))
    const pays: Record<string, Pay> = {}
    const now = new Date().toISOString().slice(0, 7)
    ms.filter((m) => m <= now).forEach((m, k) => { pays[`${santri[0].id}:${m}`] = { date: `${m}-05`, amount: 40000 }; if (k % 2 === 0) pays[`${santri[1].id}:${m}`] = { date: `${m}-08`, amount: 40000 }; pays[`${santri[3].id}:${m}`] = { date: `${m}-10`, amount: 25000 } })
    return { tpq: 'TPQ Al-Hikmah', bendahara: 'Ibu Fatimah', year: y, rate: '40.000', santri, pays, infaq: [{ id: rowId(), date: todayIso(), from: 'Hamba Allah', amount: '500.000', note: 'Untuk pembelian Al-Qur’an' }, { id: rowId(), date: todayIso(), from: 'Kotak infaq Jumat', amount: '135.000', note: '' }] }
  })
  const [tab, setTab] = useState<'syahriah' | 'infaq'>('syahriah')
  const ms = months(s.year)
  const now = new Date().toISOString().slice(0, 7)
  const rateOf = (x: Santri) => (x.rate.trim() === '' ? num(s.rate) : num(x.rate))
  const key = (x: Santri, m: string) => `${x.id}:${m}`
  const mname = (m: string) => new Date(`${m}-01T12:00`).toLocaleDateString(locale(), { month: 'short' })
  const due = (x: Santri) => (rateOf(x) ? ms.filter((m) => m <= now) : [])
  const arrears = (x: Santri) => due(x).filter((m) => !s.pays[key(x, m)]).length * rateOf(x)
  const toggle = (x: Santri, m: string) => { const p = { ...s.pays }; if (p[key(x, m)]) delete p[key(x, m)]; else p[key(x, m)] = { date: todayIso(), amount: rateOf(x) }; setS({ ...s, pays: p }) }
  const inMonth = (m: string) => s.santri.reduce((a, x) => a + (s.pays[key(x, m)]?.amount ?? 0), 0)
  const totalSy = ms.reduce((a, m) => a + inMonth(m), 0)
  const totalIn = s.infaq.reduce((a, i) => a + num(i.amount), 0)
  const totalArr = s.santri.reduce((a, x) => a + arrears(x), 0)
  const updS = (id: string, p: Partial<Santri>) => setS({ ...s, santri: s.santri.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const updI = (id: string, p: Partial<Infaq>) => setS({ ...s, infaq: s.infaq.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const receipt = (x: Santri) => {
    const paid = ms.filter((m) => s.pays[key(x, m)])
    const amt = paid.reduce((a, m) => a + s.pays[key(x, m)].amount, 0)
    printHtml(`${t('Kwitansi', 'Receipt')} ${x.name}`, `<div style="border:1px solid #333;padding:16px;max-width:170mm"><div style="display:flex;justify-content:space-between"><b style="font-size:17px">${escapeHtml(s.tpq)}</b><b>${escapeHtml(t('KWITANSI SYAHRIAH', 'TUITION RECEIPT'))}</b></div><p style="color:#000;margin-top:10px">${escapeHtml(t('Telah diterima dari wali santri', 'Received from the parent of'))} <b>${escapeHtml(x.name)}</b> (${escapeHtml(x.kelas)})</p><p style="color:#000">${escapeHtml(t('Untuk pembayaran syahriah bulan', 'For tuition of'))}: ${escapeHtml(paid.map((m) => new Date(`${m}-01T12:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })).join(', ') || '-')}</p><p style="font-size:18px;color:#000"><b>${escapeHtml(rp(amt))}</b></p><p style="color:#000;font-style:italic">${escapeHtml(t('Terbilang', 'In words'))}: ${escapeHtml(amountWords(amt))}</p><div style="text-align:right;margin-top:16px">${escapeHtml(new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}<br>${escapeHtml(t('Bendahara', 'Treasurer'))}<br><br><br><b>${escapeHtml(s.bendahara)}</b></div></div>`)
  }
  const report = () => printHtml(`${t('Rekap', 'Recap')} ${s.tpq}`, `<h1>${escapeHtml(t('Rekap Syahriah & Infaq', 'Tuition & Donations Recap'))} ${escapeHtml(s.tpq)}</h1><p>${s.year}/${s.year + 1}</p><table><thead><tr><th>${escapeHtml(t('Santri', 'Student'))}</th>${ms.map((m) => `<th>${escapeHtml(mname(m))}</th>`).join('')}<th class="n">${escapeHtml(t('Tunggakan', 'Arrears'))}</th></tr></thead><tbody>${s.santri.map((x) => `<tr><td>${escapeHtml(x.name)}</td>${ms.map((m) => `<td>${s.pays[key(x, m)] ? '✓' : !rateOf(x) ? '–' : m <= now ? '✗' : ''}</td>`).join('')}<td class="n">${escapeHtml(rp(arrears(x)))}</td></tr>`).join('')}</tbody><tfoot><tr><td>${escapeHtml(t('Masuk', 'In'))}</td>${ms.map((m) => `<td>${inMonth(m) ? (inMonth(m) / 1000).toFixed(0) + 'k' : ''}</td>`).join('')}<td class="n">${escapeHtml(rp(totalArr))}</td></tr></tfoot></table><h2>${escapeHtml(t('Infaq', 'Donations'))}</h2><table><thead><tr><th>${escapeHtml(t('Tanggal', 'Date'))}</th><th>${escapeHtml(t('Dari', 'From'))}</th><th>${escapeHtml(t('Keterangan', 'Note'))}</th><th class="n">${escapeHtml(t('Jumlah', 'Amount'))}</th></tr></thead><tbody>${s.infaq.map((i) => `<tr><td>${escapeHtml(i.date)}</td><td>${escapeHtml(i.from)}</td><td>${escapeHtml(i.note)}</td><td class="n">${escapeHtml(rp(num(i.amount)))}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Total</td><td class="n">${escapeHtml(rp(totalIn))}</td></tr></tfoot></table><p style="color:#000"><b>${escapeHtml(t('Total kas masuk', 'Total received'))}: ${escapeHtml(rp(totalSy + totalIn))}</b></p>`)
  const excel = () => saveXlsx(`syahriah-${s.year}.xlsx`, [
    { name: t('Syahriah', 'Tuition'), rows: [[t('Santri', 'Student'), t('Kelas', 'Class'), t('Tarif', 'Rate'), ...ms, t('Tunggakan', 'Arrears')], ...s.santri.map((x) => [x.name, x.kelas, rateOf(x), ...ms.map((m) => s.pays[key(x, m)]?.amount ?? ''), arrears(x)])], money: [2, 15] },
    { name: t('Infaq', 'Donations'), rows: [[t('Tanggal', 'Date'), t('Dari', 'From'), t('Keterangan', 'Note'), t('Jumlah', 'Amount')], ...s.infaq.map((i) => [i.date, i.from, i.note, num(i.amount)])], money: [3] },
  ])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama TPQ', 'TPQ name')} numeric={false} value={s.tpq} onChange={(v) => setS({ ...s, tpq: v })} />
        <Field label={t('Bendahara', 'Treasurer')} numeric={false} value={s.bendahara} onChange={(v) => setS({ ...s, bendahara: v })} />
        <Field label={t('Syahriah per bulan', 'Monthly tuition')} value={s.rate} onChange={(v) => setS({ ...s, rate: v })} />
        <label className="space-y-1 text-sm"><span>{t('Tahun ajaran', 'School year')}</span><select className={inputCls} value={s.year} onChange={(e) => setS({ ...s, year: +e.target.value })}>{[-1, 0, 1].map((d) => startYear() + d).map((y) => <option key={y} value={y}>{y}/{y + 1}</option>)}</select></label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Syahriah masuk', 'Tuition received')} value={rp(totalSy)} tone="good" />
        <Stat label={t('Tunggakan s.d. bulan ini', 'Arrears to date')} value={rp(totalArr)} tone={totalArr ? 'bad' : 'good'} sub={`${s.santri.filter((x) => arrears(x) > 0).length} ${t('santri', 'students')}`} />
        <Stat label={t('Infaq', 'Donations')} value={rp(totalIn)} sub={`${s.infaq.length} ${t('catatan', 'entries')}`} />
        <Stat label={t('Total kas masuk', 'Total received')} value={rp(totalSy + totalIn)} />
      </Stats>
      <div className="flex gap-2">{(['syahriah', 'infaq'] as const).map((k) => <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k} className={`rounded-full border px-4 py-1.5 text-sm ${tab === k ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{k === 'syahriah' ? t('Syahriah', 'Tuition') : t('Infaq', 'Donations')}</button>)}</div>
      {tab === 'syahriah' ? <>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="border-b text-xs text-muted-foreground"><th className="p-1 text-left">{t('Santri', 'Student')}</th><th className="p-1">{t('Tarif', 'Rate')}</th>{ms.map((m) => <th key={m} className={`p-1 ${m === now ? 'text-brand-2' : ''}`}>{mname(m)}</th>)}<th className="p-1 text-right">{t('Tunggakan', 'Arrears')}</th><th /></tr></thead>
          <tbody>{s.santri.map((x) => (
            <tr key={x.id} className="border-b">
              <td className="p-1"><input className={`${inputCls} h-8 min-w-32`} value={x.name} onChange={(e) => updS(x.id, { name: e.target.value })} aria-label={t('Nama', 'Name')} /><input className="mt-0.5 w-full bg-transparent text-xs text-muted-foreground outline-none" value={x.note} placeholder={t('kelas / keterangan', 'class / note')} onChange={(e) => updS(x.id, { note: e.target.value })} aria-label={t('Keterangan', 'Note')} /></td>
              <td className="p-1"><input className={`${inputCls} h-8 w-20 max-w-20 text-right text-xs`} value={x.rate} placeholder={s.rate} onChange={(e) => updS(x.id, { rate: e.target.value })} aria-label={t('Tarif khusus', 'Own rate')} /></td>
              {ms.map((m) => { const p = s.pays[key(x, m)]; const free = !rateOf(x); return <td key={m} className="p-0.5 text-center"><button type="button" disabled={free} onClick={() => toggle(x, m)} title={p ? `${p.date} · ${rp(p.amount)}` : ''} aria-label={`${x.name} ${m}`} aria-pressed={!!p} className={`size-8 rounded-md border text-xs ${p ? 'bg-emerald-500/80 text-white' : free ? 'opacity-30' : m <= now ? 'border-red-400/60 text-red-500' : ''}`}>{p ? '✓' : free ? '–' : ''}</button></td> })}
              <td className={`p-1 text-right font-mono text-xs ${arrears(x) ? 'text-red-500' : ''}`}>{rp(arrears(x))}</td>
              <td className="p-1 whitespace-nowrap"><button type="button" onClick={() => receipt(x)} aria-label={t('Kwitansi', 'Receipt')} className="rounded border p-1"><Printer className="size-3.5" /></button><button type="button" onClick={() => setS({ ...s, santri: s.santri.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="ml-1 p-1 text-red-500"><Trash2 className="size-3.5" /></button></td>
            </tr>))}
            <tr className="text-xs text-muted-foreground"><td className="p-1">{t('Masuk', 'In')}</td><td />{ms.map((m) => <td key={m} className="p-1 text-center">{inMonth(m) ? `${Math.round(inMonth(m) / 1000)}k` : ''}</td>)}<td /><td /></tr>
          </tbody>
        </table></div>
        <button type="button" onClick={() => setS({ ...s, santri: [...s.santri, { id: rowId(), name: '', kelas: '', rate: '', note: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Santri', 'Student')}</button>
      </> : <div className="space-y-2">
        {s.infaq.map((i) => (
          <div key={i.id} className="flex flex-wrap items-center gap-2">
            <input type="date" className={`${inputCls} w-40 max-w-40`} value={i.date} onChange={(e) => updI(i.id, { date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-36`} value={i.from} placeholder={t('Dari', 'From')} onChange={(e) => updI(i.id, { from: e.target.value })} aria-label={t('Dari', 'From')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={i.note} placeholder={t('Keterangan', 'Note')} onChange={(e) => updI(i.id, { note: e.target.value })} aria-label={t('Keterangan', 'Note')} />
            <input className={`${inputCls} w-32 max-w-32 text-right`} value={i.amount} inputMode="numeric" onChange={(e) => updI(i.id, { amount: e.target.value })} aria-label={t('Jumlah', 'Amount')} />
            <button type="button" onClick={() => setS({ ...s, infaq: s.infaq.filter((y) => y.id !== i.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
          </div>))}
        <button type="button" onClick={() => setS({ ...s, infaq: [{ id: rowId(), date: todayIso(), from: '', amount: '', note: '' }, ...s.infaq] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Infaq', 'Donation')}</button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={report} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak rekap', 'Print recap')}</button>
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />Excel</button>
      </div>
      <Note>{t('Ketuk kotak bulan untuk mencatat bayar (tanggal hari ini, sebesar tarif santri itu); ketuk lagi untuk membatalkan. Tarif khusus diisi per santri, 0 = dibebaskan. Tunggakan dihitung sampai bulan berjalan. Data tersimpan di peramban ini; unduh Excel sebagai cadangan.', 'Tap a month to record a payment (today, at that student’s rate); tap again to undo. Set an own rate per student, 0 = exempt. Arrears count up to the current month. Data stays in this browser; download Excel as a backup.')}</Note>
    </div>
  )
}
