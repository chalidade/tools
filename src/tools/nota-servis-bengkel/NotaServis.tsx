import { useState } from 'react'
import { MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, htmlTable, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { addDaysIso, printReceipt, waNumber } from '@/tools/nota-laundry/receipt'

// Workshop service bill: plate, odometer, complaint, labour and parts lines,
// discount, a warranty period and the next service, printed as a 58/80 mm
// receipt or an A4 page, sent on WhatsApp, and kept in a history per plate.

interface Line {
  kind: 'jasa' | 'part'
  name: string
  qty: number
  price: number
}
interface Job {
  id: string
  no: number
  date: string
  plate: string
  vehicle: string
  km: string
  customer: string
  phone: string
  complaint: string
  mechanic: string
  lines: Line[]
  discount: number
  warrantyDays: number
  nextKm: string
  nextDate: string
}
interface Shop {
  name: string
  address: string
  phone: string
  width: 58 | 80
  next: number
  jobs: Job[]
}

const total = (j: Job) => Math.max(0, j.lines.reduce((a, l) => a + l.qty * l.price, 0) - j.discount)

export default function NotaServis() {
  const t = useT()
  const [s, setS] = useSaved<Shop>('nota-servis-bengkel', () => ({ name: '', address: '', phone: '', width: 58, next: 1, jobs: [] }))
  const blank = (): Job => ({ id: '', no: s.next, date: todayIso(), plate: '', vehicle: '', km: '', customer: '', phone: '', complaint: '', mechanic: '', lines: [], discount: 0, warrantyDays: 7, nextKm: '', nextDate: addDaysIso(todayIso(), 60) })
  const [j, setJ] = useState<Job>(blank)
  const [line, setLine] = useState({ kind: 'jasa' as 'jasa' | 'part', name: '', qty: '1', price: '' })
  const [tab, setTab] = useState<'nota' | 'riwayat' | 'toko'>('nota')
  const [q, setQ] = useState('')
  const sub = (k: Line['kind']) => j.lines.filter((l) => l.kind === k).reduce((a, l) => a + l.qty * l.price, 0)
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  const noText = (n: number) => `SV-${String(n).padStart(4, '0')}`
  const kmNum = (v: string) => num(v).toLocaleString(locale())
  const history = j.plate.trim() ? s.jobs.filter((x) => x.id !== j.id && x.plate.replace(/\s/g, '').toUpperCase() === j.plate.replace(/\s/g, '').toUpperCase()) : []

  const addLine = () => {
    if (!line.name.trim()) return
    setJ({ ...j, lines: [...j.lines, { kind: line.kind, name: line.name.trim(), qty: num(line.qty) || 1, price: num(line.price) }] })
    setLine({ ...line, name: '', qty: '1', price: '' })
  }
  const save = () => {
    if (!j.plate.trim() || !j.lines.length) return null
    const x = { ...j, plate: j.plate.toUpperCase().trim(), id: j.id || rowId() }
    setS({ ...s, next: j.id ? s.next : s.next + 1, jobs: j.id ? s.jobs.map((y) => (y.id === j.id ? x : y)) : [x, ...s.jobs] })
    setJ(x)
    return x
  }
  const warrantyText = (x: Job) => (x.warrantyDays ? t(`Garansi jasa ${x.warrantyDays} hari, s.d. ${fmtD(addDaysIso(x.date, x.warrantyDays))}`, `Labour warranty ${x.warrantyDays} days, until ${fmtD(addDaysIso(x.date, x.warrantyDays))}`) : '')
  const nextText = (x: Job) => [x.nextKm && `${kmNum(x.nextKm)} km`, x.nextDate && fmtD(x.nextDate)].filter(Boolean).join(t(' atau ', ' or '))

  const receipt = (x: Job) => {
    const rows = x.lines.map((l) => `<tr><td colspan="2">${escapeHtml(l.name)}</td></tr><tr><td>${l.qty} × ${rp(l.price)}</td><td class="n">${rp(l.qty * l.price)}</td></tr>`).join('')
    printReceipt(
      noText(x.no),
      `<h1>${escapeHtml(s.name || 'BENGKEL')}</h1>${s.address ? `<p class="c">${escapeHtml(s.address)}</p>` : ''}${s.phone ? `<p class="c">${escapeHtml(s.phone)}</p>` : ''}<hr><p>${noText(x.no)} · ${fmtD(x.date)}</p><p class="b">${escapeHtml(x.plate)} ${escapeHtml(x.vehicle)}</p>${x.km ? `<p>KM ${kmNum(x.km)}</p>` : ''}${x.customer ? `<p>${escapeHtml(x.customer)}</p>` : ''}<hr><table>${rows}${x.discount ? `<tr><td>${t('Diskon', 'Discount')}</td><td class="n">−${rp(x.discount)}</td></tr>` : ''}</table><hr><table><tr><td class="big">TOTAL</td><td class="n big">${rp(total(x))}</td></tr></table><hr>${x.warrantyDays ? `<p>${warrantyText(x)}</p>` : ''}${nextText(x) ? `<p>${t('Servis berikutnya', 'Next service')}: ${nextText(x)}</p>` : ''}${x.mechanic ? `<p>${t('Mekanik', 'Mechanic')}: ${escapeHtml(x.mechanic)}</p>` : ''}<p class="c">${t('Terima kasih', 'Thank you')}</p>`,
      s.width,
    )
  }
  const a4 = (x: Job) => {
    const rows = x.lines.map((l) => [l.kind === 'jasa' ? t('Jasa', 'Labour') : t('Suku cadang', 'Part'), l.name, l.qty, l.price, l.qty * l.price])
    printHtml(
      noText(x.no),
      `<h1>${escapeHtml(s.name || t('Nota Servis', 'Service Bill'))}</h1><p>${escapeHtml([s.address, s.phone].filter(Boolean).join(' · '))}</p><h2>${t('Nota Servis', 'Service Bill')} ${noText(x.no)} — ${fmtD(x.date)}</h2><p><b>${escapeHtml(x.plate)}</b> ${escapeHtml(x.vehicle)}${x.km ? ` · KM ${kmNum(x.km)}` : ''}${x.customer ? ` · ${escapeHtml(x.customer)}` : ''}</p>${x.complaint ? `<p>${t('Keluhan', 'Complaint')}: ${escapeHtml(x.complaint)}</p>` : ''}${htmlTable([t('Jenis', 'Type'), t('Uraian', 'Item'), t('Qty', 'Qty'), t('Harga', 'Price'), t('Jumlah', 'Amount')], rows, [3, 4], x.discount ? ['', t('Diskon', 'Discount'), '', null, -x.discount] : undefined)}<h2>Total: ${rp(total(x))}</h2>${x.warrantyDays ? `<p>${warrantyText(x)}</p>` : ''}${nextText(x) ? `<p>${t('Servis berikutnya', 'Next service')}: ${nextText(x)}</p>` : ''}<p style="margin-top:40px">${t('Mekanik', 'Mechanic')}: ${escapeHtml(x.mechanic || '____________')} &nbsp; &nbsp; ${t('Pelanggan', 'Customer')}: ____________</p>`,
    )
  }
  const wa = (x: Job) => {
    const text = t(
      `Halo ${x.customer || 'Bapak/Ibu'}, servis kendaraan ${x.plate} di ${s.name || 'bengkel kami'} sudah selesai.\n${x.lines.map((l) => `- ${l.name}${l.qty > 1 ? ` ×${l.qty}` : ''}: ${rp(l.qty * l.price)}`).join('\n')}${x.discount ? `\nDiskon: −${rp(x.discount)}` : ''}\nTotal: ${rp(total(x))}\n${warrantyText(x)}${nextText(x) ? `\nServis berikutnya: ${nextText(x)}` : ''}\nTerima kasih!`,
      `Hi ${x.customer || 'there'}, the service on ${x.plate} at ${s.name || 'our workshop'} is done.\n${x.lines.map((l) => `- ${l.name}${l.qty > 1 ? ` ×${l.qty}` : ''}: ${rp(l.qty * l.price)}`).join('\n')}${x.discount ? `\nDiscount: −${rp(x.discount)}` : ''}\nTotal: ${rp(total(x))}\n${warrantyText(x)}${nextText(x) ? `\nNext service: ${nextText(x)}` : ''}\nThank you!`,
    )
    return `https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent(text)}`
  }
  const found = s.jobs.filter((x) => `${x.plate} ${x.customer} ${x.vehicle}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="space-y-5">
      <Segmented label={t('Menu', 'Menu')} value={tab} onChange={setTab} options={[{ value: 'nota', label: t('Nota', 'Bill') }, { value: 'riwayat', label: t(`Riwayat (${s.jobs.length})`, `History (${s.jobs.length})`) }, { value: 'toko', label: t('Bengkel', 'Workshop') }]} />

      {tab === 'nota' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Plat nomor', 'Plate')} numeric={false} value={j.plate} onChange={(v) => setJ({ ...j, plate: v })} placeholder="B 1234 XYZ" />
            <Field label={t('Kendaraan', 'Vehicle')} numeric={false} value={j.vehicle} onChange={(v) => setJ({ ...j, vehicle: v })} placeholder="Vario 125" />
            <Field label={t('Kilometer', 'Odometer')} value={j.km} onChange={(v) => setJ({ ...j, km: v, nextKm: num(v) ? String(num(v) + 2000) : j.nextKm })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={j.date} onChange={(e) => setJ({ ...j, date: e.target.value })} /></label>
            <Field label={t('Pelanggan', 'Customer')} numeric={false} value={j.customer} onChange={(v) => setJ({ ...j, customer: v })} />
            <Field label={t('No. HP', 'Phone')} type="tel" value={j.phone} onChange={(v) => setJ({ ...j, phone: v })} />
            <Field label={t('Mekanik', 'Mechanic')} numeric={false} value={j.mechanic} onChange={(v) => setJ({ ...j, mechanic: v })} />
            <Field label={t('Keluhan', 'Complaint')} numeric={false} value={j.complaint} onChange={(v) => setJ({ ...j, complaint: v })} />
          </div>
          {history.length > 0 && <p className="text-xs text-muted-foreground">{t('Riwayat plat ini', 'This plate before')}: {history.slice(0, 3).map((x) => `${fmtD(x.date)}${x.km ? ` (${kmNum(x.km)} km)` : ''}: ${x.lines.map((l) => l.name).join(', ')}`).join(' · ')}</p>}

          <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[auto_2fr_0.6fr_1fr_auto]">
            <Segmented label={t('Jenis', 'Type')} value={line.kind} onChange={(k) => setLine({ ...line, kind: k })} options={[{ value: 'jasa', label: t('Jasa', 'Labour') }, { value: 'part', label: t('Part', 'Part') }]} />
            <Field label={t('Uraian', 'Item')} numeric={false} value={line.name} onChange={(v) => setLine({ ...line, name: v })} placeholder={line.kind === 'jasa' ? t('Servis CVT', 'CVT service') : t('Oli mesin 0,8 L', 'Engine oil 0.8 L')} />
            <Field label="Qty" value={line.qty} onChange={(v) => setLine({ ...line, qty: v })} />
            <Field label={t('Harga', 'Price')} value={line.price} onChange={(v) => setLine({ ...line, price: v })} />
            <button type="button" onClick={addLine} aria-label={t('Tambah', 'Add')} className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
          </div>
          {j.lines.length > 0 && (
            <ul className="divide-y rounded-xl border text-sm">
              {j.lines.map((l, i) => (
                <li key={i} className="flex items-center gap-2 p-2"><span className="w-12 text-xs text-muted-foreground">{l.kind === 'jasa' ? t('Jasa', 'Labour') : 'Part'}</span><span className="flex-1">{l.name}{l.qty !== 1 && <span className="text-muted-foreground"> ×{l.qty}</span>}</span><b className="tabular-nums">{rp(l.qty * l.price)}</b><button type="button" onClick={() => setJ({ ...j, lines: j.lines.filter((_, k) => k !== i) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>
              ))}
            </ul>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Diskon (Rp)', 'Discount')} value={j.discount ? String(j.discount) : ''} onChange={(v) => setJ({ ...j, discount: num(v) })} />
            <Field label={t('Garansi jasa (hari)', 'Warranty (days)')} value={String(j.warrantyDays)} onChange={(v) => setJ({ ...j, warrantyDays: Math.round(num(v)) })} />
            <Field label={t('Servis berikutnya (km)', 'Next service (km)')} value={j.nextKm} onChange={(v) => setJ({ ...j, nextKm: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('…atau tanggal', '…or date')}<input type="date" className={inputCls} value={j.nextDate} onChange={(e) => setJ({ ...j, nextDate: e.target.value })} /></label>
          </div>
          <Stats cols={3}>
            <Stat label={t('Jasa', 'Labour')} value={rp(sub('jasa'))} />
            <Stat label={t('Suku cadang', 'Parts')} value={rp(sub('part'))} />
            <Stat label={`Total ${noText(j.no)}`} value={rp(total(j))} />
          </Stats>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!j.plate.trim() || !j.lines.length} onClick={() => { const x = save(); if (x) receipt(x) }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Printer className="size-4" />{t('Simpan & cetak struk', 'Save & print receipt')}</button>
            <button type="button" disabled={!j.plate.trim() || !j.lines.length} onClick={() => { const x = save(); if (x) a4(x) }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Printer className="size-4" />A4 / PDF</button>
            {j.id && j.phone && <a href={wa(j)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><MessageCircle className="size-4" />WhatsApp</a>}
            {j.id && <button type="button" onClick={() => setJ({ ...blank(), no: s.next })} className="h-10 rounded-lg border px-3 text-sm">{t('Nota baru', 'New bill')}</button>}
          </div>
        </div>
      )}

      {tab === 'riwayat' && (
        <div className="space-y-3">
          <input className={inputCls} placeholder={t('Cari plat, nama, kendaraan…', 'Search plate, name, vehicle…')} value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="divide-y rounded-xl border text-sm">
            {found.slice(0, 200).map((x) => (
              <li key={x.id} className="flex items-center gap-2 p-3">
                <span className="flex-1"><b>{x.plate}</b> {x.vehicle} <span className="block text-xs text-muted-foreground">{noText(x.no)} · {fmtD(x.date)}{x.km ? ` · ${kmNum(x.km)} km` : ''} · {rp(total(x))}</span></span>
                <button type="button" onClick={() => receipt(x)} aria-label={t('Cetak ulang', 'Reprint')} className="inline-flex size-9 items-center justify-center rounded-lg border"><Printer className="size-4" /></button>
                <button type="button" onClick={() => { setJ(x); setTab('nota') }} className="h-9 rounded-lg border px-2 text-xs">{t('Buka', 'Open')}</button>
                <button type="button" onClick={() => confirm(t('Hapus nota ini?', 'Delete this bill?')) && setS({ ...s, jobs: s.jobs.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
              </li>
            ))}
            {!found.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada nota.', 'No bills yet.')}</li>}
          </ul>
        </div>
      )}

      {tab === 'toko' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label={t('Nama bengkel', 'Workshop name')} numeric={false} value={s.name} onChange={(v) => setS({ ...s, name: v })} />
          <Field label={t('Alamat', 'Address')} numeric={false} value={s.address} onChange={(v) => setS({ ...s, address: v })} />
          <Field label={t('No. HP/WA', 'Phone')} type="tel" value={s.phone} onChange={(v) => setS({ ...s, phone: v })} />
          <Field label={t('Nomor nota berikutnya', 'Next bill number')} value={String(s.next)} onChange={(v) => setS({ ...s, next: Math.max(1, Math.round(num(v))) })} />
          <Segmented label={t('Lebar kertas struk', 'Receipt paper')} value={s.width} onChange={(w) => setS({ ...s, width: w })} options={[{ value: 58, label: '58 mm' }, { value: 80, label: '80 mm' }]} />
        </div>
      )}
      <Note>{t('Nota tersimpan di perangkat ini saja.', 'Bills stay on this device only.')}</Note>
    </div>
  )
}
