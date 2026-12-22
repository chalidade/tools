import { useState } from 'react'
import { ChevronLeft, ChevronRight, MessageCircle, Plus, Trash2, X } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Appointment book for a salon, barbershop or make-up artist: bookings per
// staff member on a day grid, clashes flagged, WhatsApp confirmations.

interface Service {
  id: string
  name: string
  minutes: number
  price: number
}
interface Booking {
  id: string
  date: string
  time: string // HH:MM
  staff: string
  service: string
  customer: string
  phone: string
  note: string
  done?: boolean
}
interface Book {
  shop: string
  open: number
  close: number
  staff: string[]
  services: Service[]
  bookings: Booking[]
}

const mins = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const shiftDay = (iso: string, d: number) => {
  const x = new Date(`${iso}T12:00:00`)
  x.setDate(x.getDate() + d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
const SLOT = 30
const ROW = 28

export default function BookingBook() {
  const t = useT()
  const [b, setB] = useSaved<Book>('buku-booking', () => ({
    shop: '',
    open: 9,
    close: 21,
    staff: ['Kapster 1', 'Kapster 2'],
    services: [
      { id: 's1', name: 'Potong rambut', minutes: 30, price: 35000 },
      { id: 's2', name: 'Creambath', minutes: 60, price: 75000 },
      { id: 's3', name: 'Make up pesta', minutes: 90, price: 350000 },
    ],
    bookings: [],
  }))
  const [day, setDay] = useState(todayIso())
  const [form, setForm] = useState<Booking | null>(null)
  const [setup, setSetup] = useState(false)
  const [ns, setNs] = useState({ name: '', minutes: '30', price: '' })

  const svc = (id: string) => b.services.find((s) => s.id === id)
  const end = (x: Booking) => mins(x.time) + (svc(x.service)?.minutes ?? SLOT)
  const today = b.bookings.filter((x) => x.date === day)
  const clash = (x: Booking) => today.some((y) => y.id !== x.id && y.staff === x.staff && mins(y.time) < end(x) && mins(x.time) < end(y))
  const formClash = form && b.bookings.some((y) => y.id !== form.id && y.date === form.date && y.staff === form.staff && mins(y.time) < end(form) && mins(form.time) < end(y))
  const slots = Array.from({ length: Math.max(1, ((b.close - b.open) * 60) / SLOT) }, (_, i) => b.open * 60 + i * SLOT)
  const income = today.reduce((a, x) => a + (svc(x.service)?.price ?? 0), 0)
  const dayLabel = new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })

  const openNew = (staff: string, time: string) => setForm({ id: '', date: day, time, staff, service: b.services[0]?.id ?? '', customer: '', phone: '', note: '' })
  const save = () => {
    if (!form || !form.customer.trim()) return
    const x = { ...form, customer: form.customer.trim(), id: form.id || rowId() }
    setB({ ...b, bookings: form.id ? b.bookings.map((y) => (y.id === form.id ? x : y)) : [...b.bookings, x] })
    setForm(null)
  }
  const wa = (x: Booking) => {
    const d = new Date(`${x.date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })
    const s = svc(x.service)
    const text = t(
      `Halo ${x.customer}, booking Anda di ${b.shop || 'kami'} sudah tercatat:\n📅 ${d}, jam ${x.time}\n💇 ${s?.name ?? ''} dengan ${x.staff}\nMohon datang 10 menit lebih awal. Balas pesan ini jika ingin mengubah jadwal. Terima kasih!`,
      `Hi ${x.customer}, your booking at ${b.shop || 'our place'} is confirmed:\n📅 ${d}, ${x.time}\n💇 ${s?.name ?? ''} with ${x.staff}\nPlease arrive 10 minutes early. Reply here to reschedule. Thank you!`,
    )
    return `https://wa.me/${x.phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setDay(shiftDay(day, -1))} aria-label={t('Hari sebelumnya', 'Previous day')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronLeft className="size-4" /></button>
        <input type="date" className={inputCls} style={{ width: 'auto' }} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
        <button type="button" onClick={() => setDay(shiftDay(day, 1))} aria-label={t('Hari berikutnya', 'Next day')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronRight className="size-4" /></button>
        <button type="button" onClick={() => setDay(todayIso())} className="h-10 rounded-lg border px-3 text-sm">{t('Hari ini', 'Today')}</button>
        <button type="button" onClick={() => setSetup(!setup)} className="ml-auto h-10 rounded-lg border px-3 text-sm">{setup ? t('Tutup pengaturan', 'Close settings') : t('Kapster & layanan', 'Staff & services')}</button>
      </div>

      {setup && (
        <div className="space-y-4 rounded-xl border p-4">
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Nama usaha', 'Business name')} numeric={false} value={b.shop} onChange={(v) => setB({ ...b, shop: v })} />
            <Field label={t('Buka (jam)', 'Opens (hour)')} value={String(b.open)} onChange={(v) => setB({ ...b, open: Math.min(23, Math.round(num(v))) })} />
            <Field label={t('Tutup (jam)', 'Closes (hour)')} value={String(b.close)} onChange={(v) => setB({ ...b, close: Math.min(24, Math.max(b.open + 1, Math.round(num(v)))) })} />
          </div>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Kapster/MUA (satu nama per baris)', 'Staff (one name per line)')}
            <textarea rows={3} className={inputCls} value={b.staff.join('\n')} onChange={(e) => setB({ ...b, staff: e.target.value.split('\n') })} onBlur={() => setB({ ...b, staff: b.staff.map((s) => s.trim()).filter(Boolean) })} />
          </label>
          <ul className="divide-y text-sm">
            {b.services.map((s) => (
              <li key={s.id} className="flex items-center gap-2 py-1.5"><span className="flex-1">{s.name}</span><span className="text-muted-foreground">{s.minutes} {t('mnt', 'min')}</span><span className="w-28 text-right tabular-nums">{rp(s.price)}</span><button type="button" onClick={() => setB({ ...b, services: b.services.filter((x) => x.id !== s.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>
            ))}
          </ul>
          <div className="grid grid-cols-[2fr_1fr_1fr_auto] items-end gap-2">
            <Field label={t('Layanan', 'Service')} numeric={false} value={ns.name} onChange={(v) => setNs({ ...ns, name: v })} />
            <Field label={t('Durasi (mnt)', 'Minutes')} value={ns.minutes} onChange={(v) => setNs({ ...ns, minutes: v })} />
            <Field label={t('Harga', 'Price')} value={ns.price} onChange={(v) => setNs({ ...ns, price: v })} />
            <button type="button" onClick={() => ns.name.trim() && (setB({ ...b, services: [...b.services, { id: rowId(), name: ns.name.trim(), minutes: Math.max(5, Math.round(num(ns.minutes))), price: num(ns.price) }] }), setNs({ name: '', minutes: '30', price: '' }))} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-3 text-brand-ink" aria-label={t('Tambah layanan', 'Add service')}><Plus className="size-4" /></button>
          </div>
        </div>
      )}

      <Stats cols={3}>
        <Stat label={dayLabel} value={`${today.length} ${t('booking', 'bookings')}`} />
        <Stat label={t('Perkiraan pendapatan', 'Expected income')} value={rp(income)} />
        <Stat label={t('Jadwal bentrok', 'Clashes')} value={today.filter(clash).length} tone={today.some(clash) ? 'bad' : undefined} />
      </Stats>

      <div className="overflow-x-auto rounded-xl border">
        <div className="grid min-w-max" style={{ gridTemplateColumns: `56px repeat(${Math.max(1, b.staff.length)}, minmax(140px, 1fr))` }}>
          <div className="sticky left-0 border-b bg-background" />
          {b.staff.map((s) => <div key={s} className="border-b border-l p-2 text-center text-sm font-medium">{s}</div>)}
          <div className="relative border-r" style={{ height: slots.length * ROW }}>
            {slots.map((m, i) => <div key={m} className="absolute right-1 text-[11px] text-muted-foreground tabular-nums" style={{ top: i * ROW + 2 }}>{m % 60 === 0 ? hhmm(m) : ''}</div>)}
          </div>
          {b.staff.map((s) => (
            <div key={s} className="relative border-l" style={{ height: slots.length * ROW }}>
              {slots.map((m, i) => <button key={m} type="button" onClick={() => openNew(s, hhmm(m))} aria-label={`${s} ${hhmm(m)}`} className={`absolute inset-x-0 hover:bg-muted ${m % 60 === 0 ? 'border-t' : 'border-t border-dashed border-border/50'}`} style={{ top: i * ROW, height: ROW }} />)}
              {today.filter((x) => x.staff === s).map((x) => {
                const top = ((mins(x.time) - b.open * 60) / SLOT) * ROW
                const h = Math.max(ROW, ((end(x) - mins(x.time)) / SLOT) * ROW)
                return (
                  <button key={x.id} type="button" onClick={() => setForm(x)} className={`absolute inset-x-1 overflow-hidden rounded-md border p-1 text-left text-xs ${clash(x) ? 'border-red-500 bg-red-500/15' : x.done ? 'bg-muted text-muted-foreground' : 'border-brand-2/40 bg-brand-fill/25'}`} style={{ top: top + 1, height: h - 2 }}>
                    <b>{x.time}</b> {x.customer}
                    <span className="block truncate text-muted-foreground">{svc(x.service)?.name}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t('Ketuk kotak kosong untuk menambah booking, ketuk booking untuk mengubah.', 'Tap an empty slot to add a booking, tap a booking to edit it.')}</p>

      {form && (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between"><p className="font-semibold">{form.id ? t('Ubah booking', 'Edit booking') : t('Booking baru', 'New booking')}</p><button type="button" onClick={() => setForm(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('Nama pelanggan', 'Customer')} numeric={false} value={form.customer} onChange={(v) => setForm({ ...form, customer: v })} />
            <Field label={t('No. HP', 'Phone')} type="tel" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Layanan', 'Service')}<select className={inputCls} value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>{b.services.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.minutes} {t('mnt', 'min')})</option>)}</select></label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Kapster/MUA', 'Staff')}<select className={inputCls} value={form.staff} onChange={(e) => setForm({ ...form, staff: e.target.value })}>{b.staff.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jam', 'Time')}<input type="time" step={300} className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label>
          </div>
          <Field label={t('Catatan', 'Note')} numeric={false} value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
          {formClash && <p className="text-sm text-red-500">{t('Bentrok dengan booking lain untuk kapster ini.', 'This clashes with another booking for this staff member.')}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={save} className="h-9 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{t('Simpan', 'Save')}</button>
            {form.id && form.phone && <a href={wa(form)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><MessageCircle className="size-4" />{t('Konfirmasi WA', 'Confirm on WhatsApp')}</a>}
            {form.id && <button type="button" onClick={() => (setB({ ...b, bookings: b.bookings.map((y) => (y.id === form.id ? { ...y, done: !y.done } : y)) }), setForm(null))} className="h-9 rounded-lg border px-3 text-sm">{form.done ? t('Batal selesai', 'Mark not done') : t('Tandai selesai', 'Mark done')}</button>}
            {form.id && <button type="button" onClick={() => (setB({ ...b, bookings: b.bookings.filter((y) => y.id !== form.id) }), setForm(null))} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hapus booking', 'Delete booking')}</button>}
          </div>
        </div>
      )}
      <Note>{t('Jadwal tersimpan di perangkat ini saja.', 'The schedule stays on this device only.')}</Note>
    </div>
  )
}
