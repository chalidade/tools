import { useState } from 'react'
import { MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { addDaysIso, printReceipt, waNumber } from './receipt'

// Laundry tickets: weight-priced (kiloan) and per-item (satuan) lines, an
// express surcharge, the pick-up date, down payment, a 58/80 mm receipt and
// WhatsApp messages; tickets stay on this device with their status.

interface Price {
  id: string
  name: string
  unit: 'kg' | 'pcs'
  price: number
  days: number
}
interface Line {
  priceId: string
  name: string
  unit: 'kg' | 'pcs'
  qty: number
  price: number
}
type Status = 'proses' | 'selesai' | 'diambil'
interface Ticket {
  id: string
  no: number
  date: string
  ready: string
  customer: string
  phone: string
  lines: Line[]
  express: boolean
  paid: number
  note: string
  status: Status
}
interface Shop {
  name: string
  address: string
  phone: string
  expressPct: number
  width: 58 | 80
  next: number
  prices: Price[]
  tickets: Ticket[]
}

const sum = (k: Ticket, pct: number) => {
  const base = k.lines.reduce((a, l) => a + l.qty * l.price, 0)
  return Math.round(base * (k.express ? 1 + pct / 100 : 1))
}

export default function NotaLaundry() {
  const t = useT()
  const [s, setS] = useSaved<Shop>('nota-laundry', () => ({
    name: '',
    address: '',
    phone: '',
    expressPct: 50,
    width: 58,
    next: 1,
    prices: [
      { id: 'p1', name: 'Cuci kering setrika', unit: 'kg', price: 7000, days: 2 },
      { id: 'p2', name: 'Setrika saja', unit: 'kg', price: 5000, days: 1 },
      { id: 'p3', name: 'Bed cover', unit: 'pcs', price: 25000, days: 3 },
      { id: 'p4', name: 'Jas', unit: 'pcs', price: 20000, days: 3 },
    ],
    tickets: [],
  }))
  const blank = (): Ticket => ({ id: '', no: s.next, date: todayIso(), ready: addDaysIso(todayIso(), 2), customer: '', phone: '', lines: [], express: false, paid: 0, note: '', status: 'proses' })
  const [k, setK] = useState<Ticket>(blank)
  const [line, setLine] = useState({ priceId: s.prices[0]?.id ?? '', qty: '' })
  const [paid, setPaid] = useState('')
  const [tab, setTab] = useState<'nota' | 'daftar' | 'harga'>('nota')
  const [np, setNp] = useState({ name: '', unit: 'kg' as 'kg' | 'pcs', price: '', days: '2' })
  const total = sum(k, s.expressPct)
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })
  const noText = (n: number) => `LD-${String(n).padStart(4, '0')}`

  const readyFor = (lines: Line[], express: boolean) => {
    const days = Math.max(0, ...lines.map((l) => s.prices.find((p) => p.id === l.priceId)?.days ?? 2))
    return addDaysIso(k.date, express ? Math.max(0, Math.ceil(days / 2)) : days)
  }
  const addLine = () => {
    const p = s.prices.find((x) => x.id === line.priceId)
    if (!p || !num(line.qty)) return
    const lines = [...k.lines, { priceId: p.id, name: p.name, unit: p.unit, qty: num(line.qty), price: p.price }]
    setK({ ...k, lines, ready: readyFor(lines, k.express) })
    setLine({ ...line, qty: '' })
  }
  const saveTicket = () => {
    if (!k.customer.trim() || !k.lines.length) return null
    const x = { ...k, customer: k.customer.trim(), paid: num(paid), id: k.id || rowId() }
    setS({ ...s, next: k.id ? s.next : s.next + 1, tickets: k.id ? s.tickets.map((y) => (y.id === k.id ? x : y)) : [x, ...s.tickets] })
    setK(x)
    return x
  }
  const receipt = (x: Ticket) => {
    const tot = sum(x, s.expressPct)
    const rows = x.lines.map((l) => `<tr><td colspan="2">${escapeHtml(l.name)}</td></tr><tr><td>${l.qty.toLocaleString(locale())} ${l.unit} × ${rp(l.price)}</td><td class="n">${rp(l.qty * l.price)}</td></tr>`).join('')
    printReceipt(
      noText(x.no),
      `<h1>${escapeHtml(s.name || 'LAUNDRY')}</h1>${s.address ? `<p class="c">${escapeHtml(s.address)}</p>` : ''}${s.phone ? `<p class="c">${escapeHtml(s.phone)}</p>` : ''}<hr><p>${t('No', 'No')}: <b>${noText(x.no)}</b></p><p>${t('Masuk', 'In')}: ${fmtD(x.date)}</p><p class="b">${t('Selesai', 'Ready')}: ${fmtD(x.ready)}${x.express ? ' (EXPRESS)' : ''}</p><p>${t('Pelanggan', 'Customer')}: ${escapeHtml(x.customer)}</p><hr><table>${rows}${x.express ? `<tr><td>Express +${s.expressPct}%</td><td class="n">${rp(tot - x.lines.reduce((a, l) => a + l.qty * l.price, 0))}</td></tr>` : ''}</table><hr><table><tr><td class="big">TOTAL</td><td class="n big">${rp(tot)}</td></tr><tr><td>${t('Bayar/DP', 'Paid')}</td><td class="n">${rp(x.paid)}</td></tr><tr><td class="b">${x.paid >= tot ? t('LUNAS', 'PAID') : t('Sisa', 'Due')}</td><td class="n b">${x.paid >= tot ? '' : rp(tot - x.paid)}</td></tr></table>${x.note ? `<hr><p>${escapeHtml(x.note)}</p>` : ''}<hr><p class="c">${t('Bawa nota ini saat mengambil cucian. Cucian yang tidak diambil 30 hari di luar tanggung jawab kami.', 'Bring this ticket to collect your laundry. Items not collected within 30 days are not our responsibility.')}</p><p class="c">${t('Terima kasih', 'Thank you')}</p>`,
      s.width,
    )
  }
  const waText = (x: Ticket, kind: 'masuk' | 'selesai') => {
    const tot = sum(x, s.expressPct)
    const due = Math.max(0, tot - x.paid)
    const text =
      kind === 'masuk'
        ? t(`Halo ${x.customer}, cucian Anda sudah kami terima.\nNota ${noText(x.no)}\n${x.lines.map((l) => `- ${l.name} ${l.qty} ${l.unit}`).join('\n')}\nTotal ${rp(tot)}${due ? `, sisa ${rp(due)}` : ' (lunas)'}\nPerkiraan selesai ${fmtD(x.ready)}.\n${s.name}`, `Hi ${x.customer}, we have received your laundry.\nTicket ${noText(x.no)}\n${x.lines.map((l) => `- ${l.name} ${l.qty} ${l.unit}`).join('\n')}\nTotal ${rp(tot)}${due ? `, ${rp(due)} due` : ' (paid)'}\nReady by ${fmtD(x.ready)}.\n${s.name}`)
        : t(`Halo ${x.customer}, cucian Anda (nota ${noText(x.no)}) sudah selesai dan siap diambil.${due ? ` Sisa pembayaran ${rp(due)}.` : ''} Terima kasih!\n${s.name}`, `Hi ${x.customer}, your laundry (ticket ${noText(x.no)}) is ready for pick-up.${due ? ` Balance due ${rp(due)}.` : ''} Thank you!\n${s.name}`)
    return `https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent(text)}`
  }
  const setStatus = (id: string, status: Status) => setS({ ...s, tickets: s.tickets.map((y) => (y.id === id ? { ...y, status, paid: status === 'diambil' ? Math.max(y.paid, sum(y, s.expressPct)) : y.paid } : y)) })
  const open = s.tickets.filter((x) => x.status !== 'diambil')
  const todayIn = s.tickets.filter((x) => x.date === todayIso())
  const STATUS: Record<Status, [string, string]> = { proses: ['Diproses', 'In progress'], selesai: ['Siap diambil', 'Ready'], diambil: ['Sudah diambil', 'Collected'] }

  return (
    <div className="space-y-5">
      <Segmented label={t('Menu', 'Menu')} value={tab} onChange={setTab} options={[{ value: 'nota', label: t('Nota baru', 'New ticket') }, { value: 'daftar', label: t(`Cucian (${open.length})`, `Orders (${open.length})`) }, { value: 'harga', label: t('Harga & toko', 'Prices & shop') }]} />

      {tab === 'nota' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Nama pelanggan', 'Customer')} numeric={false} value={k.customer} onChange={(v) => setK({ ...k, customer: v })} />
            <Field label={t('No. HP', 'Phone')} type="tel" value={k.phone} onChange={(v) => setK({ ...k, phone: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal masuk', 'Received')}<input type="date" className={inputCls} value={k.date} onChange={(e) => setK({ ...k, date: e.target.value })} /></label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal ambil', 'Pick-up')}<input type="date" className={inputCls} value={k.ready} onChange={(e) => setK({ ...k, ready: e.target.value })} /></label>
          </div>
          <div className="grid grid-cols-[2fr_1fr_auto] items-end gap-2">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Layanan', 'Service')}<select className={inputCls} value={line.priceId} onChange={(e) => setLine({ ...line, priceId: e.target.value })}>{s.prices.map((p) => <option key={p.id} value={p.id}>{p.name} · {rp(p.price)}/{p.unit}</option>)}</select></label>
            <Field label={s.prices.find((p) => p.id === line.priceId)?.unit === 'pcs' ? t('Jumlah (pcs)', 'Qty (pcs)') : t('Berat (kg)', 'Weight (kg)')} value={line.qty} onChange={(v) => setLine({ ...line, qty: v })} />
            <button type="button" onClick={addLine} aria-label={t('Tambah', 'Add')} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
          </div>
          {k.lines.length > 0 && (
            <ul className="divide-y rounded-xl border text-sm">
              {k.lines.map((l, i) => (
                <li key={i} className="flex items-center gap-2 p-2"><span className="flex-1">{l.name} <span className="text-muted-foreground">{l.qty.toLocaleString(locale())} {l.unit} × {rp(l.price)}</span></span><b className="tabular-nums">{rp(l.qty * l.price)}</b><button type="button" onClick={() => setK({ ...k, lines: k.lines.filter((_, j) => j !== i) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>
              ))}
            </ul>
          )}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={k.express} onChange={(e) => setK({ ...k, express: e.target.checked, ready: readyFor(k.lines, e.target.checked) })} />Express (+{s.expressPct}%, {t('selesai lebih cepat', 'faster')})</label>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Bayar/DP sekarang', 'Paid now')} value={paid} onChange={setPaid} placeholder="0" />
            <Field label={t('Catatan (noda, luntur, parfum…)', 'Note (stains, fading, scent…)')} numeric={false} value={k.note} onChange={(v) => setK({ ...k, note: v })} />
          </div>
          <Stats cols={3}>
            <Stat label={`${t('Nota', 'Ticket')} ${noText(k.no)}`} value={rp(total)} />
            <Stat label={t('Sisa bayar', 'Balance due')} value={rp(Math.max(0, total - num(paid)))} tone={total - num(paid) > 0 ? 'bad' : 'good'} />
            <Stat label={t('Selesai', 'Ready')} value={<span className="text-lg">{fmtD(k.ready)}</span>} />
          </Stats>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!k.customer.trim() || !k.lines.length} onClick={() => { const x = saveTicket(); if (x) receipt(x) }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Printer className="size-4" />{t('Simpan & cetak nota', 'Save & print')}</button>
            <button type="button" disabled={!k.customer.trim() || !k.lines.length} onClick={saveTicket} className="h-10 rounded-lg border px-3 text-sm disabled:opacity-50">{t('Simpan saja', 'Save only')}</button>
            {k.id && k.phone && <a href={waText(k, 'masuk')} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><MessageCircle className="size-4" />{t('Kirim nota WA', 'Send on WhatsApp')}</a>}
            {k.id && <button type="button" onClick={() => { setK({ ...blank(), no: s.next }); setPaid('') }} className="h-10 rounded-lg border px-3 text-sm">{t('Nota baru', 'New ticket')}</button>}
          </div>
        </div>
      )}

      {tab === 'daftar' && (
        <div className="space-y-3">
          <Stats cols={3}>
            <Stat label={t('Masuk hari ini', 'In today')} value={todayIn.length} sub={rp(todayIn.reduce((a, x) => a + sum(x, s.expressPct), 0))} />
            <Stat label={t('Siap diambil', 'Ready')} value={s.tickets.filter((x) => x.status === 'selesai').length} />
            <Stat label={t('Belum dibayar', 'Unpaid')} value={rp(open.reduce((a, x) => a + Math.max(0, sum(x, s.expressPct) - x.paid), 0))} />
          </Stats>
          <ul className="divide-y rounded-xl border text-sm">
            {s.tickets.slice(0, 200).map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-2 p-3">
                <span className="min-w-40 flex-1"><b>{noText(x.no)}</b> {x.customer}<span className="block text-xs text-muted-foreground">{t('ambil', 'pick-up')} {fmtD(x.ready)} · {rp(sum(x, s.expressPct))}{x.paid < sum(x, s.expressPct) ? ` · ${t('sisa', 'due')} ${rp(sum(x, s.expressPct) - x.paid)}` : ''}</span></span>
                <select className="h-9 rounded-lg border bg-background px-2 text-sm" value={x.status} onChange={(e) => setStatus(x.id, e.target.value as Status)} aria-label="Status">{(Object.keys(STATUS) as Status[]).map((st) => <option key={st} value={st}>{t(...STATUS[st])}</option>)}</select>
                {x.phone && x.status === 'selesai' && <a href={waText(x, 'selesai')} target="_blank" rel="noopener noreferrer" aria-label={t('Kabari via WA', 'Tell on WhatsApp')} className="inline-flex size-9 items-center justify-center rounded-lg border"><MessageCircle className="size-4" /></a>}
                <button type="button" onClick={() => receipt(x)} aria-label={t('Cetak ulang', 'Reprint')} className="inline-flex size-9 items-center justify-center rounded-lg border"><Printer className="size-4" /></button>
                <button type="button" onClick={() => { setK(x); setPaid(String(x.paid)); setTab('nota') }} className="h-9 rounded-lg border px-2 text-xs">{t('Buka', 'Open')}</button>
              </li>
            ))}
            {!s.tickets.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada nota.', 'No tickets yet.')}</li>}
          </ul>
        </div>
      )}

      {tab === 'harga' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('Nama laundry', 'Laundry name')} numeric={false} value={s.name} onChange={(v) => setS({ ...s, name: v })} />
            <Field label={t('Alamat', 'Address')} numeric={false} value={s.address} onChange={(v) => setS({ ...s, address: v })} />
            <Field label={t('No. HP/WA toko', 'Shop phone')} type="tel" value={s.phone} onChange={(v) => setS({ ...s, phone: v })} />
            <Field label={t('Biaya express (%)', 'Express surcharge (%)')} value={String(s.expressPct)} onChange={(v) => setS({ ...s, expressPct: num(v) })} />
            <Field label={t('Nomor nota berikutnya', 'Next ticket number')} value={String(s.next)} onChange={(v) => setS({ ...s, next: Math.max(1, Math.round(num(v))) })} />
            <Segmented label={t('Lebar kertas struk', 'Receipt paper')} value={s.width} onChange={(w) => setS({ ...s, width: w })} options={[{ value: 58, label: '58 mm' }, { value: 80, label: '80 mm' }]} />
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {s.prices.map((p) => (
              <li key={p.id} className="flex items-center gap-2 p-2"><span className="flex-1">{p.name}</span><span className="tabular-nums">{rp(p.price)}/{p.unit}</span><span className="w-16 text-right text-muted-foreground">{p.days} {t('hari', 'days')}</span><button type="button" onClick={() => setS({ ...s, prices: s.prices.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>
            ))}
          </ul>
          <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <Field label={t('Layanan', 'Service')} numeric={false} value={np.name} onChange={(v) => setNp({ ...np, name: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Satuan', 'Unit')}<select className={inputCls} value={np.unit} onChange={(e) => setNp({ ...np, unit: e.target.value as 'kg' | 'pcs' })}><option value="kg">kg</option><option value="pcs">pcs</option></select></label>
            <Field label={t('Harga', 'Price')} value={np.price} onChange={(v) => setNp({ ...np, price: v })} />
            <Field label={t('Lama (hari)', 'Days')} value={np.days} onChange={(v) => setNp({ ...np, days: v })} />
            <button type="button" onClick={() => np.name.trim() && num(np.price) && (setS({ ...s, prices: [...s.prices, { id: rowId(), name: np.name.trim(), unit: np.unit, price: num(np.price), days: Math.round(num(np.days)) }] }), setNp({ name: '', unit: 'kg', price: '', days: '2' }))} aria-label={t('Tambah layanan', 'Add service')} className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
          </div>
        </div>
      )}
      <Note>{t('Nota dan harga tersimpan di perangkat ini saja. Cetak ke printer struk Bluetooth/USB lewat dialog cetak browser, atau simpan sebagai PDF.', 'Tickets and prices stay on this device. Print to a Bluetooth/USB receipt printer through the browser print dialog, or save as PDF.')}</Note>
    </div>
  )
}
