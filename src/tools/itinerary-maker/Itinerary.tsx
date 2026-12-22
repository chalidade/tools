import { Plus, Printer, Trash2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Day-by-day trip plan for travel agents and umrah organisers: items per day
// with time, activity, place and notes, printed as a tidy A4 page (save as
// PDF from the print dialog) or copied as WhatsApp text.

interface Item {
  id: string
  time: string
  what: string
  place: string
  note: string
}
interface Day {
  id: string
  title: string
  items: Item[]
}
interface Trip {
  title: string
  agency: string
  contact: string
  start: string
  people: string
  hotel: string
  notes: string
  color: string
  days: Day[]
}

const item = (time = '', what = '', place = ''): Item => ({ id: rowId(), time, what, place, note: '' })
const dayOf = (start: string, i: number) => {
  const d = new Date(`${start}T12:00:00`)
  d.setDate(d.getDate() + i)
  return d
}

function printTrip(trip: Trip, dateText: (i: number) => string, labels: { day: string; notes: string; hotel: string; people: string }) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
  document.body.appendChild(frame)
  const e = escapeHtml
  const c = trip.color
  const days = trip.days
    .map(
      (d, i) =>
        `<section><div class="dh"><span class="dn">${labels.day} ${i + 1}</span><span class="dd">${dateText(i)}</span>${d.title ? `<span class="dt">${e(d.title)}</span>` : ''}</div><table>${d.items
          .filter((x) => x.what.trim())
          .map((x) => `<tr><td class="tm">${e(x.time)}</td><td><b>${e(x.what)}</b>${x.place ? `<div class="pl">${e(x.place)}</div>` : ''}${x.note ? `<div class="nt">${e(x.note)}</div>` : ''}</td></tr>`)
          .join('')}</table></section>`,
    )
    .join('')
  frame.contentDocument!.open()
  frame.contentDocument!.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${e(trip.title)}</title><style>@page{size:A4;margin:14mm}body{font:12px/1.45 system-ui,sans-serif;color:#111;margin:0}header{border-bottom:3px solid ${c};padding-bottom:10px;margin-bottom:14px}h1{font-size:24px;margin:0}.meta{color:#555;margin-top:4px}.ag{float:right;text-align:right;color:#333}section{break-inside:avoid;margin-bottom:14px}.dh{display:flex;gap:10px;align-items:baseline;background:${c}22;border-left:5px solid ${c};padding:6px 10px;border-radius:4px}.dn{font-weight:800}.dd{color:#555}.dt{font-weight:600}table{width:100%;border-collapse:collapse;margin-top:4px}td{padding:5px 8px;border-bottom:1px solid #eee;vertical-align:top}td.tm{width:70px;font-variant-numeric:tabular-nums;color:#333;font-weight:600}.pl{color:#555}.nt{color:#777;font-size:11px}.box{border:1px solid #ddd;border-radius:6px;padding:8px 10px;margin-top:10px;white-space:pre-wrap}</style></head><body><header><div class="ag">${e(trip.agency)}<br>${e(trip.contact)}</div><h1>${e(trip.title)}</h1><div class="meta">${dateText(0)}${trip.days.length > 1 ? ` – ${dateText(trip.days.length - 1)}` : ''}${trip.people ? ` · ${labels.people}: ${e(trip.people)}` : ''}${trip.hotel ? ` · ${labels.hotel}: ${e(trip.hotel)}` : ''}</div></header>${days}${trip.notes ? `<div class="box"><b>${labels.notes}</b>\n${e(trip.notes)}</div>` : ''}</body></html>`,
  )
  frame.contentDocument!.close()
  frame.contentWindow!.onafterprint = () => frame.remove()
  window.setTimeout(() => {
    frame.contentWindow!.focus()
    frame.contentWindow!.print()
  }, 250)
}

export default function Itinerary() {
  const t = useT()
  const [trip, setTrip] = useSaved<Trip>('itinerary-maker', () => ({
    title: 'Umroh Reguler 9 Hari',
    agency: '',
    contact: '',
    start: todayIso(),
    people: '',
    hotel: '',
    notes: '',
    color: '#0f766e',
    days: [
      { id: rowId(), title: 'Keberangkatan', items: [item('08:00', 'Kumpul di bandara', 'Terminal 3'), item('11:30', 'Penerbangan ke Madinah')] },
      { id: rowId(), title: 'Madinah', items: [item('04:00', 'Sholat Subuh berjamaah', 'Masjid Nabawi'), item('09:00', 'Ziarah')] },
    ],
  }))
  const dateText = (i: number) => dayOf(trip.start, i).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const setDay = (id: string, p: Partial<Day>) => setTrip({ ...trip, days: trip.days.map((d) => (d.id === id ? { ...d, ...p } : d)) })
  const setItem = (d: Day, id: string, p: Partial<Item>) => setDay(d.id, { items: d.items.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const text = [
    `*${trip.title}*`,
    trip.agency,
    ...trip.days.flatMap((d, i) => ['', `*${t('Hari', 'Day')} ${i + 1}: ${dateText(i)}*${d.title ? ` · ${d.title}` : ''}`, ...d.items.filter((x) => x.what.trim()).map((x) => `${x.time ? `${x.time} ` : ''}${x.what}${x.place ? ` (${x.place})` : ''}`)]),
    trip.notes ? `\n${trip.notes}` : '',
  ]
    .filter((x, i) => i > 1 || x)
    .join('\n')

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Judul perjalanan', 'Trip title')} numeric={false} value={trip.title} onChange={(v) => setTrip({ ...trip, title: v })} className="col-span-2 sm:col-span-1" />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal mulai', 'Start date')}<input type="date" className={inputCls} value={trip.start} onChange={(e) => e.target.value && setTrip({ ...trip, start: e.target.value })} /></label>
        <Field label={t('Peserta', 'Travellers')} numeric={false} value={trip.people} onChange={(v) => setTrip({ ...trip, people: v })} placeholder="40 jamaah" />
        <Field label={t('Hotel', 'Hotel')} numeric={false} value={trip.hotel} onChange={(v) => setTrip({ ...trip, hotel: v })} />
        <Field label={t('Nama travel/agen', 'Agency')} numeric={false} value={trip.agency} onChange={(v) => setTrip({ ...trip, agency: v })} />
        <Field label={t('Kontak (tour leader/HP)', 'Contact')} numeric={false} value={trip.contact} onChange={(v) => setTrip({ ...trip, contact: v })} />
      </div>

      {trip.days.map((d, i) => (
        <div key={d.id} className="space-y-2 rounded-xl border p-3">
          <div className="flex items-center gap-2">
            <span className="shrink-0 rounded-md bg-brand-fill px-2 py-1 text-xs font-bold text-brand-ink">{t('Hari', 'Day')} {i + 1}</span>
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">{dateText(i)}</span>
            <input className={`${inputCls} py-1.5`} value={d.title} placeholder={t('Judul hari (kota, tema)', 'Day title (city, theme)')} onChange={(e) => setDay(d.id, { title: e.target.value })} />
            <button type="button" onClick={() => setTrip({ ...trip, days: trip.days.filter((x) => x.id !== d.id) })} aria-label={t('Hapus hari', 'Remove day')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
          {d.items.map((x) => (
            <div key={x.id} className="grid grid-cols-[84px_1fr_auto] gap-2 sm:grid-cols-[84px_2fr_1.3fr_1.3fr_auto]">
              <input type="time" className={`${inputCls} px-2 py-1.5 text-sm`} value={x.time} onChange={(e) => setItem(d, x.id, { time: e.target.value })} aria-label={t('Jam', 'Time')} />
              <input className={`${inputCls} py-1.5 text-sm`} value={x.what} placeholder={t('Kegiatan', 'Activity')} onChange={(e) => setItem(d, x.id, { what: e.target.value })} />
              <input className={`${inputCls} hidden py-1.5 text-sm sm:block`} value={x.place} placeholder={t('Tempat', 'Place')} onChange={(e) => setItem(d, x.id, { place: e.target.value })} />
              <input className={`${inputCls} hidden py-1.5 text-sm sm:block`} value={x.note} placeholder={t('Catatan', 'Note')} onChange={(e) => setItem(d, x.id, { note: e.target.value })} />
              <button type="button" onClick={() => setDay(d.id, { items: d.items.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setDay(d.id, { items: [...d.items, item()] })} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><Plus className="size-3.5" />{t('Kegiatan', 'Activity')}</button>
        </div>
      ))}
      <button type="button" onClick={() => setTrip({ ...trip, days: [...trip.days, { id: rowId(), title: '', items: [item()] }] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah hari', 'Add day')}</button>

      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Catatan untuk peserta (perlengkapan, aturan, kontak darurat)', 'Notes for travellers (packing, rules, emergency contacts)')}
        <textarea rows={3} className={inputCls} value={trip.notes} onChange={(e) => setTrip({ ...trip, notes: e.target.value })} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">{t('Warna', 'Colour')}<input type="color" value={trip.color} onChange={(e) => setTrip({ ...trip, color: e.target.value })} className="size-8 cursor-pointer rounded" /></label>
        <button type="button" onClick={() => printTrip(trip, dateText, { day: t('Hari', 'Day'), notes: t('Catatan', 'Notes'), hotel: t('Hotel', 'Hotel'), people: t('Peserta', 'Travellers') })} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / simpan PDF', 'Print / save PDF')}</button>
        <CopyButton text={text} label={t('Salin untuk WhatsApp', 'Copy for WhatsApp')} variant="outline" />
      </div>
      <Note>{t('Jadwal tersimpan di perangkat ini. Di dialog cetak pilih "Simpan sebagai PDF" untuk berkas PDF.', 'The plan stays on this device. In the print dialog choose "Save as PDF" for a PDF file.')}</Note>
    </div>
  )
}
