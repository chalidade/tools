import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Length of stay and a bill estimate: admit and discharge times, room
// moves (ward → ICU → ward) with a daily rate each, a daily visit fee,
// other items, then the total against a package rate (e.g. the INA-CBG
// tariff the coder gives) → over or under.

interface Seg { id: string; room: string; from: string; rate: string }
interface Item { id: string; name: string; amt: string }
interface S { admit: string; out: string; method: 'date' | 'hours'; segs: Seg[]; visit: string; items: Item[]; pkg: string }

const DAY = 86_400_000
const dayStart = (iso: string) => { const d = new Date(iso); d.setHours(0, 0, 0, 0); return d.getTime() }

export default function HariRawat() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-hari-rawat-dan-klaim', () => ({
    admit: '2026-12-20T21:30', out: '2026-12-26T10:00', method: 'date',
    segs: [{ id: rowId(), room: 'Kelas 2', from: '2026-12-20T21:30', rate: '350000' }, { id: rowId(), room: 'ICU', from: '2026-12-22T08:00', rate: '1500000' }, { id: rowId(), room: 'Kelas 2', from: '2026-12-24T09:00', rate: '350000' }],
    visit: '75000', items: [{ id: rowId(), name: 'Laboratorium', amt: '1250000' }, { id: rowId(), name: 'Obat & BMHP', amt: '2800000' }, { id: rowId(), name: 'Radiologi', amt: '450000' }], pkg: '9500000',
  }))
  const a = new Date(s.admit).getTime(), o = new Date(s.out).getTime()
  const valid = Number.isFinite(a) && Number.isFinite(o) && o > a
  const hours = valid ? (o - a) / 3_600_000 : NaN
  const los = !valid ? NaN : s.method === 'date' ? Math.max(1, Math.round((dayStart(s.out) - dayStart(s.admit)) / DAY)) : Math.max(1, Math.ceil(hours / 24 - 1e-9))
  // Days per room segment, counted the same way; the last segment gets what is left so the sum equals LOS.
  const segs = [...s.segs].sort((x, y) => x.from.localeCompare(y.from))
  const segDays = segs.map((g, i) => {
    const start = Math.max(new Date(g.from).getTime(), a), end = i < segs.length - 1 ? new Date(segs[i + 1].from).getTime() : o
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0
    return s.method === 'date' ? Math.round((dayStart(new Date(end).toISOString()) - dayStart(new Date(start).toISOString())) / DAY) : Math.ceil((end - start) / DAY - 1e-9)
  })
  const sumSeg = segDays.reduce((x, y) => x + y, 0)
  if (segDays.length && Number.isFinite(los) && sumSeg !== los) segDays[segDays.length - 1] = Math.max(0, segDays[segDays.length - 1] + los - sumSeg)
  const roomCost = segs.reduce((x, g, i) => x + num(g.rate) * segDays[i], 0)
  const visitCost = num(s.visit) * (Number.isFinite(los) ? los : 0)
  const itemCost = s.items.reduce((x, it) => x + num(it.amt), 0)
  const total = roomCost + visitCost + itemCost
  const pkg = num(s.pkg)
  const diff = pkg ? pkg - total : NaN
  const updSeg = (id: string, p: Partial<Seg>) => setS({ ...s, segs: s.segs.map((g) => (g.id === id ? { ...g, ...p } : g)) })
  const updItem = (id: string, p: Partial<Item>) => setS({ ...s, items: s.items.map((g) => (g.id === id ? { ...g, ...p } : g)) })
  const dt = (iso: string) => new Date(iso).toLocaleString(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const print = () => printHtml(t('Rincian rawat inap', 'Inpatient summary'), `<h1>${escapeHtml(t('Rincian Hari Rawat & Perkiraan Biaya', 'Length of Stay & Cost Estimate'))}</h1><p>${escapeHtml(t('Masuk', 'Admitted'))}: ${escapeHtml(dt(s.admit))} · ${escapeHtml(t('Keluar', 'Discharged'))}: ${escapeHtml(dt(s.out))} · <b>${los} ${escapeHtml(t('hari rawat', 'days'))}</b> (${fmt(hours, 1)} ${escapeHtml(t('jam', 'hours'))})</p><table><thead><tr><th>${escapeHtml(t('Uraian', 'Item'))}</th><th class="n">${escapeHtml(t('Hari', 'Days'))}</th><th class="n">${escapeHtml(t('Tarif', 'Rate'))}</th><th class="n">${escapeHtml(t('Jumlah', 'Amount'))}</th></tr></thead><tbody>${segs.map((g, i) => `<tr><td>${escapeHtml(g.room)} (${escapeHtml(dt(g.from))})</td><td class="n">${segDays[i]}</td><td class="n">${escapeHtml(rp(num(g.rate)))}</td><td class="n">${escapeHtml(rp(num(g.rate) * segDays[i]))}</td></tr>`).join('')}<tr><td>${escapeHtml(t('Visite dokter', 'Doctor visits'))}</td><td class="n">${los}</td><td class="n">${escapeHtml(rp(num(s.visit)))}</td><td class="n">${escapeHtml(rp(visitCost))}</td></tr>${s.items.map((it) => `<tr><td>${escapeHtml(it.name)}</td><td></td><td></td><td class="n">${escapeHtml(rp(num(it.amt)))}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Total</td><td class="n">${escapeHtml(rp(total))}</td></tr>${pkg ? `<tr><td colspan="3">${escapeHtml(t('Tarif paket', 'Package rate'))}</td><td class="n">${escapeHtml(rp(pkg))}</td></tr><tr><td colspan="3">${escapeHtml(diff >= 0 ? t('Sisa (paket − biaya)', 'Margin (package − cost)') : t('Kekurangan (biaya − paket)', 'Shortfall (cost − package)'))}</td><td class="n">${escapeHtml(rp(Math.abs(diff)))}</td></tr>` : ''}</tfoot></table>`)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Masuk', 'Admitted')} numeric={false} type="datetime-local" value={s.admit} onChange={(v) => setS({ ...s, admit: v })} />
        <Field label={t('Keluar', 'Discharged')} numeric={false} type="datetime-local" value={s.out} onChange={(v) => setS({ ...s, out: v })} />
        <Segmented label={t('Cara hitung', 'Counting')} value={s.method} options={[{ value: 'date', label: t('tanggal keluar − masuk', 'discharge − admit date') }, { value: 'hours', label: t('per 24 jam', 'per 24 hours') }]} onChange={(v) => setS({ ...s, method: v as S['method'] })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Hari rawat', 'Length of stay')} value={Number.isFinite(los) ? `${los} ${t('hari', 'days')}` : '–'} sub={Number.isFinite(hours) ? t(`${fmt(hours, 1)} jam`, `${fmt(hours, 1)} hours`) : t('tanggal keluar harus setelah masuk', 'discharge must be after admission')} />
        <Stat label={t('Perkiraan biaya', 'Estimated cost')} value={rp(total)} />
        <Stat label={t('Tarif paket', 'Package rate')} value={pkg ? rp(pkg) : '–'} />
        <Stat label={diff >= 0 ? t('Sisa paket', 'Package margin') : t('Kekurangan', 'Shortfall')} value={Number.isFinite(diff) ? rp(Math.abs(diff)) : '–'} tone={Number.isFinite(diff) ? (diff >= 0 ? 'good' : 'bad') : undefined} />
      </Stats>
      <div className="space-y-2 rounded-xl border p-3">
        <div className="text-sm font-medium">{t('Ruang rawat (urut waktu pindah)', 'Rooms (in order of moves)')}</div>
        {segs.map((g, i) => <div key={g.id} className="flex flex-wrap items-center gap-2 text-sm">
          <input className={`${inputCls} w-32 max-w-32`} value={g.room} onChange={(e) => updSeg(g.id, { room: e.target.value })} aria-label={t('Ruang', 'Room')} />
          <input type="datetime-local" className={`${inputCls} w-52 max-w-52`} value={g.from} onChange={(e) => updSeg(g.id, { from: e.target.value })} aria-label={t('Mulai', 'From')} />
          <input className={`${inputCls} w-32 max-w-32`} value={g.rate} onChange={(e) => updSeg(g.id, { rate: e.target.value })} inputMode="numeric" aria-label={t('Tarif per hari', 'Rate per day')} />
          <span className="w-44 text-right">{segDays[i]} {t('hari', 'd')} · {rp(num(g.rate) * segDays[i])}</span>
          <button type="button" disabled={s.segs.length <= 1} onClick={() => setS({ ...s, segs: s.segs.filter((x) => x.id !== g.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500 disabled:opacity-30"><Trash2 className="size-4" /></button>
        </div>)}
        <button type="button" onClick={() => setS({ ...s, segs: [...s.segs, { id: rowId(), room: '', from: s.out, rate: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Pindah ruang', 'Room move')}</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2"><Field label={t('Visite dokter per hari', 'Doctor visit per day')} value={s.visit} onChange={(v) => setS({ ...s, visit: v })} /><Field label={t('Tarif paket / INA-CBG (opsional)', 'Package / INA-CBG rate (optional)')} value={s.pkg} onChange={(v) => setS({ ...s, pkg: v })} /></div>
      <div className="space-y-2 rounded-xl border p-3">
        <div className="text-sm font-medium">{t('Biaya lain', 'Other charges')}</div>
        {s.items.map((it) => <div key={it.id} className="flex gap-2"><input className={`${inputCls} min-w-0 flex-1`} value={it.name} onChange={(e) => updItem(it.id, { name: e.target.value })} aria-label={t('Uraian', 'Item')} /><input className={`${inputCls} w-36 max-w-36`} value={it.amt} onChange={(e) => updItem(it.id, { amt: e.target.value })} inputMode="numeric" aria-label={t('Jumlah', 'Amount')} /><button type="button" onClick={() => setS({ ...s, items: s.items.filter((x) => x.id !== it.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button></div>)}
        <button type="button" onClick={() => setS({ ...s, items: [...s.items, { id: rowId(), name: '', amt: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Biaya', 'Charge')}</button>
      </div>
      <button type="button" onClick={print} disabled={!valid} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t('Cetak rincian', 'Print summary')}</button>
      <Note>{t('"Tanggal keluar − masuk" adalah cara yang lazim di rumah sakit (masuk dan keluar di hari yang sama dihitung 1 hari); "per 24 jam" membulatkan ke atas tiap 24 jam. Tarif INA-CBG ditentukan oleh grouper dari diagnosis dan tindakan; alat ini hanya membandingkan angka yang kamu isi. Data tersimpan di peramban ini.', '"Discharge − admit date" is the usual hospital method (same-day admit and discharge counts as 1 day); "per 24 hours" rounds up every 24 hours. The INA-CBG tariff comes from the grouper using diagnoses and procedures; this tool only compares the figure you enter. Data stays in this browser.')}</Note>
    </div>
  )
}
