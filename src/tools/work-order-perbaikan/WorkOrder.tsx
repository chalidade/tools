import { useState } from 'react'
import { PenLine, Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, num, rp, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { SignaturePad } from '@/tools/sign-pdf/SignaturePad'
import { pngDataUrl } from '@/tools/laporan-kecelakaan-nearmiss/photo'

// Maintenance work order: a breakdown report (machine, location, reporter,
// problem, priority, type) becomes a numbered WO with the technician, start
// and finish times, the work done, spare parts used with prices, and
// signatures of the technician and the requester → duration, downtime,
// parts cost, and a printable A4 form. The next number counts up.

interface Part { id: string; name: string; qty: string; price: string }
interface S { seq: number; date: string; machine: string; loc: string; reporter: string; problem: string; prio: 'low' | 'med' | 'high'; kind: 'cm' | 'pm'; tech: string; stop: string; start: string; done: string; cause: string; action: string; parts: Part[]; status: 'open' | 'done' }
const PRIO = { low: ['Rendah', 'Low'], med: ['Sedang', 'Medium'], high: ['Tinggi / mesin berhenti', 'High / machine down'] } as const
const KIND = { cm: ['Korektif (perbaikan)', 'Corrective (repair)'], pm: ['Preventif (perawatan)', 'Preventive (service)'] } as const
const now16 = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16) }
const diffMin = (a: string, b: string) => (a && b ? Math.max(0, (new Date(b).getTime() - new Date(a).getTime()) / 60000) : 0)
const dur = (m: number) => `${Math.floor(m / 60)} j ${Math.round(m % 60)} m`

export default function WorkOrder() {
  const t = useT()
  const [s, setS] = useSaved<S>('work-order-perbaikan', () => ({ seq: 1, date: todayIso(), machine: 'Mesin press #2', loc: 'Line A', reporter: 'Andi (operator)', problem: 'Oli hidrolik bocor di silinder utama, tekanan turun', prio: 'high', kind: 'cm', tech: 'Rudi', stop: now16(), start: now16(), done: '', cause: '', action: '', parts: [{ id: rowId(), name: 'Seal kit silinder 63 mm', qty: '1', price: '450000' }], status: 'open' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const [signs, setSigns] = useState<{ tech?: string; req?: string }>({})
  const [signing, setSigning] = useState<'tech' | 'req' | null>(null)
  const [sure, setSure] = useState(false)
  const woNo = `WO-${s.date.replace(/-/g, '').slice(2)}-${String(s.seq).padStart(3, '0')}`
  const repair = diffMin(s.start, s.done), down = diffMin(s.stop, s.done), wait = diffMin(s.stop, s.start)
  const cost = s.parts.reduce((a, p) => a + num(p.qty) * num(p.price), 0)
  const upd = (id: string, k: keyof Part, v: string) => setS({ ...s, parts: s.parts.map((p) => (p.id === id ? { ...p, [k]: v } : p)) })
  const fmtDt = (v: string) => (v ? new Date(v).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-')
  const next = () => { if (!sure) { setSure(true); return } setSure(false); setSigns({}); setS({ ...s, seq: s.seq + 1, date: todayIso(), problem: '', cause: '', action: '', stop: now16(), start: now16(), done: '', parts: [], status: 'open' }) }

  const print = () => {
    const e = escapeHtml
    const sig = (k: 'tech' | 'req', who: string) => `<td style="text-align:center;border:0;width:50%">${k === 'tech' ? 'Teknisi' : 'Peminta / produksi'}<br>${signs[k] ? `<img src="${signs[k]}" style="height:56px">` : '<div style="height:56px"></div>'}<br>( ${e(who || '................')} )</td>`
    printHtml(woNo, `<div style="display:flex;justify-content:space-between;align-items:baseline"><h1>Work Order Perbaikan</h1><h1>${woNo}</h1></div>
<table><tr><th style="width:22%">Tanggal</th><td>${e(s.date)}</td><th style="width:18%">Status</th><td>${s.status === 'done' ? 'SELESAI' : 'TERBUKA'}</td></tr><tr><th>Mesin</th><td>${e(s.machine)}</td><th>Lokasi</th><td>${e(s.loc)}</td></tr><tr><th>Pelapor</th><td>${e(s.reporter)}</td><th>Prioritas</th><td>${PRIO[s.prio][0]}</td></tr><tr><th>Jenis</th><td>${KIND[s.kind][0]}</td><th>Teknisi</th><td>${e(s.tech)}</td></tr></table>
<h2>Keluhan / kerusakan</h2><p style="color:#000;white-space:pre-wrap">${e(s.problem)}</p>
<h2>Waktu</h2><table><tr><th>Mesin berhenti</th><td>${fmtDt(s.stop)}</td><th>Mulai dikerjakan</th><td>${fmtDt(s.start)}</td><th>Selesai</th><td>${fmtDt(s.done)}</td></tr><tr><th>Tunggu teknisi</th><td>${dur(wait)}</td><th>Lama perbaikan</th><td>${dur(repair)}</td><th>Total downtime</th><td>${dur(down)}</td></tr></table>
<h2>Penyebab</h2><p style="color:#000;white-space:pre-wrap">${e(s.cause || '-')}</p><h2>Tindakan perbaikan</h2><p style="color:#000;white-space:pre-wrap">${e(s.action || '-')}</p>
<h2>Sparepart</h2><table><thead><tr><th>Nama</th><th class="n">Jumlah</th><th class="n">Harga</th><th class="n">Subtotal</th></tr></thead><tbody>${s.parts.map((p) => `<tr><td>${e(p.name)}</td><td class="n">${e(p.qty)}</td><td class="n">${rp(num(p.price))}</td><td class="n">${rp(num(p.qty) * num(p.price))}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Total</td><td class="n">${rp(cost)}</td></tr></tfoot></table>
<table style="margin-top:20px"><tr>${sig('tech', s.tech)}${sig('req', s.reporter)}</tr></table>`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-mono text-lg font-bold">{woNo}</p>
        <Segmented label="Status" value={s.status} options={[{ value: 'open', label: t('Terbuka', 'Open') }, { value: 'done', label: t('Selesai', 'Done') }]} onChange={(v) => setS({ ...s, status: v as S['status'] })} /></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={set('date')} />
        <Field label={t('Mesin / aset', 'Machine / asset')} numeric={false} value={s.machine} onChange={set('machine')} />
        <Field label={t('Lokasi', 'Location')} numeric={false} value={s.loc} onChange={set('loc')} />
        <Field label={t('Pelapor', 'Reported by')} numeric={false} value={s.reporter} onChange={set('reporter')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Keluhan / kerusakan', 'Problem')}</span><textarea className={`${inputCls} min-h-16`} value={s.problem} onChange={(e) => set('problem')(e.target.value)} /></label>
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Prioritas', 'Priority')} value={s.prio} options={(Object.keys(PRIO) as S['prio'][]).map((k) => ({ value: k, label: t(PRIO[k][0], PRIO[k][1]) }))} onChange={(v) => setS({ ...s, prio: v as S['prio'] })} />
        <Segmented label={t('Jenis', 'Type')} value={s.kind} options={(Object.keys(KIND) as S['kind'][]).map((k) => ({ value: k, label: t(KIND[k][0], KIND[k][1]) }))} onChange={(v) => setS({ ...s, kind: v as S['kind'] })} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Teknisi', 'Technician')} numeric={false} value={s.tech} onChange={set('tech')} />
        <Field label={t('Mesin berhenti', 'Machine stopped')} type="datetime-local" numeric={false} value={s.stop} onChange={set('stop')} />
        <Field label={t('Mulai dikerjakan', 'Work started')} type="datetime-local" numeric={false} value={s.start} onChange={set('start')} />
        <div className="space-y-1"><Field label={t('Selesai', 'Finished')} type="datetime-local" numeric={false} value={s.done} onChange={set('done')} />{!s.done && <button type="button" onClick={() => setS({ ...s, done: now16(), status: 'done' })} className="text-xs underline">{t('selesai sekarang', 'finished now')}</button>}</div>
      </div>
      <Stats cols={4}>
        <Stat label={t('Tunggu teknisi', 'Response time')} value={dur(wait)} />
        <Stat label={t('Lama perbaikan', 'Repair time')} value={s.done ? dur(repair) : '–'} />
        <Stat label="Downtime" value={s.done ? dur(down) : '–'} tone={s.done ? (down <= 60 ? 'good' : 'bad') : undefined} />
        <Stat label={t('Biaya sparepart', 'Parts cost')} value={rp(cost)} />
      </Stats>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm"><span>{t('Penyebab', 'Cause')}</span><textarea className={`${inputCls} min-h-16`} value={s.cause} onChange={(e) => set('cause')(e.target.value)} /></label>
        <label className="block space-y-1 text-sm"><span>{t('Tindakan perbaikan', 'Work done')}</span><textarea className={`${inputCls} min-h-16`} value={s.action} onChange={(e) => set('action')(e.target.value)} /></label>
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Sparepart dipakai', 'Spare parts used')}</p>
        {s.parts.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <input className={`${inputCls} min-w-0 flex-1`} value={p.name} onChange={(e) => upd(p.id, 'name', e.target.value)} placeholder={t('nama part', 'part name')} aria-label={t('Nama part', 'Part name')} />
            <input className={`${inputCls} w-16 max-w-16 shrink-0 text-right`} inputMode="decimal" value={p.qty} onChange={(e) => upd(p.id, 'qty', e.target.value)} aria-label={t('Jumlah', 'Qty')} />
            <input className={`${inputCls} w-28 max-w-28 shrink-0 text-right`} inputMode="numeric" value={p.price} onChange={(e) => upd(p.id, 'price', e.target.value)} placeholder={t('harga', 'price')} aria-label={t('Harga', 'Price')} />
            <button type="button" onClick={() => setS({ ...s, parts: s.parts.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, parts: [...s.parts, { id: rowId(), name: '', qty: '1', price: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah sparepart', 'Add part')}</button>
      </div>
      <div className="flex flex-wrap gap-3">
        {(['tech', 'req'] as const).map((k) => <div key={k} className="flex items-center gap-2 text-sm"><span>{k === 'tech' ? t('TTD teknisi', 'Technician signs') : t('TTD peminta', 'Requester signs')}</span>{signs[k] ? <img src={signs[k]} alt="" className="h-10 w-28 rounded border bg-white object-contain" /> : <button type="button" onClick={() => setSigning(k)} className="inline-flex h-9 items-center gap-1 rounded-lg border px-2"><PenLine className="size-4" />{t('Tanda tangan', 'Sign')}</button>}</div>)}
      </div>
      {signing && <div className="space-y-2 rounded-lg border p-3"><div className="flex justify-between"><p className="text-sm font-medium">{signing === 'tech' ? s.tech : s.reporter}</p><button type="button" onClick={() => setSigning(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div><SignaturePad key={signing} onDone={(sig) => { setSigns((a) => ({ ...a, [signing]: pngDataUrl(sig.png) })); URL.revokeObjectURL(sig.url); setSigning(null) }} /></div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak WO / PDF', 'Print WO / PDF')}</button>
        <button type="button" onClick={next} onBlur={() => setSure(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm">{sure ? t('Yakin? WO ini dikosongkan', 'Sure? This WO is cleared') : t(`WO baru (no. ${s.seq + 1})`, `New WO (no. ${s.seq + 1})`)}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t(`Downtime dihitung dari mesin berhenti sampai selesai; total ${fmt(down, 0)} menit.`, `Downtime runs from the stop to the finish; ${fmt(down, 0)} min in total.`)}</p>
      <Note>{t('Isian WO tersimpan di perangkat ini sampai dibuat WO baru; tanda tangan hanya di memori, jadi cetak atau simpan PDF sebelum menutup halaman. Nomor WO = tanggal + urutan.', 'The WO is saved on this device until you start a new one; signatures stay in memory only, so print or save as PDF before closing. WO number = date + sequence.')}</Note>
    </div>
  )
}
