import { useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Room × date board for small hotels and homestays: bookings as bars from
// check-in to check-out, double bookings flagged, today's arrivals and
// departures, and occupancy, ADR and RevPAR for the visible range.

type Status = 'booking' | 'checkin' | 'checkout' | 'batal'
interface Stay {
  id: string
  room: string
  guest: string
  phone: string
  from: string // check-in date
  to: string // check-out date (exclusive)
  rate: number
  status: Status
  note: string
}
interface Board {
  rooms: string[]
  stays: Stay[]
}

const DAYS = 14
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const nights = (s: Stay) => Math.max(0, Math.round((new Date(`${s.to}T12:00:00`).getTime() - new Date(`${s.from}T12:00:00`).getTime()) / 86400000))
const COLORS: Record<Status, string> = { booking: 'bg-sky-500/25 border-sky-500/50', checkin: 'bg-brand-fill/40 border-brand-2/50', checkout: 'bg-muted border-border', batal: 'bg-transparent border-dashed border-border opacity-50' }

export default function Okupansi() {
  const t = useT()
  const [b, setB] = useSaved<Board>('kalender-okupansi-kamar', () => ({ rooms: ['101', '102', '103', '201', '202'], stays: [] }))
  const [start, setStart] = useState(addDays(todayIso(), -1))
  const [form, setForm] = useState<Stay | null>(null)
  const [roomsText, setRoomsText] = useState<string | null>(null)
  const dates = Array.from({ length: DAYS }, (_, i) => addDays(start, i))
  const end = addDays(start, DAYS)
  const live = b.stays.filter((s) => s.status !== 'batal')
  const today = todayIso()
  const overlap = (a: Stay, c: Stay) => a.id !== c.id && a.room === c.room && a.status !== 'batal' && c.status !== 'batal' && a.from < c.to && c.from < a.to
  const clash = (s: Stay) => b.stays.some((x) => overlap(s, x))

  // occupancy over the visible range
  let roomNights = 0
  let revenue = 0
  for (const s of live) for (const d of dates) if (s.from <= d && d < s.to) {
    roomNights++
    revenue += s.rate
  }
  const capacity = b.rooms.length * DAYS
  const arrivals = live.filter((s) => s.from === today)
  const departures = live.filter((s) => s.to === today)
  const fmtD = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), o)

  const save = () => {
    if (!form || !form.guest.trim() || form.to <= form.from) return
    setB({ ...b, stays: b.stays.some((s) => s.id === form.id) ? b.stays.map((s) => (s.id === form.id ? form : s)) : [...b.stays, form] })
    setForm(null)
  }

  return (
    <div className="space-y-5">
      <Stats cols={4}>
        <Stat label={t(`Okupansi ${DAYS} hari`, `${DAYS}-day occupancy`)} value={capacity ? `${Math.round((roomNights / capacity) * 100)}%` : '—'} sub={t(`${roomNights} dari ${capacity} malam-kamar`, `${roomNights} of ${capacity} room-nights`)} />
        <Stat label="ADR" value={roomNights ? rp(revenue / roomNights) : '—'} sub={t('rata-rata harga terjual', 'average rate sold')} />
        <Stat label="RevPAR" value={capacity ? rp(revenue / capacity) : '—'} sub={t(`pendapatan ${rp(revenue)}`, `revenue ${rp(revenue)}`)} />
        <Stat label={t('Hari ini', 'Today')} value={<span className="text-lg">{t(`${arrivals.length} datang · ${departures.length} keluar`, `${arrivals.length} in · ${departures.length} out`)}</span>} />
      </Stats>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setStart(addDays(start, -7))} aria-label={t('Minggu sebelumnya', 'Previous week')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronLeft className="size-4" /></button>
        <button type="button" onClick={() => setStart(addDays(todayIso(), -1))} className="h-10 rounded-lg border px-3 text-sm">{t('Hari ini', 'Today')}</button>
        <button type="button" onClick={() => setStart(addDays(start, 7))} aria-label={t('Minggu berikutnya', 'Next week')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronRight className="size-4" /></button>
        <span className="text-sm text-muted-foreground">{fmtD(start, { day: 'numeric', month: 'short' })} – {fmtD(addDays(end, -1), { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        <button type="button" onClick={() => setRoomsText(roomsText === null ? b.rooms.join('\n') : null)} className="ml-auto h-10 rounded-lg border px-3 text-sm">{t('Atur kamar', 'Rooms')}</button>
      </div>
      {roomsText !== null && (
        <div className="space-y-2 rounded-xl border p-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Nama/nomor kamar, satu per baris', 'Room names, one per line')}<textarea rows={5} className={inputCls} value={roomsText} onChange={(e) => setRoomsText(e.target.value)} /></label>
          <button type="button" onClick={() => { setB({ ...b, rooms: roomsText.split('\n').map((s) => s.trim()).filter(Boolean) }); setRoomsText(null) }} className="h-9 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink">{t('Simpan', 'Save')}</button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border">
        <div className="grid min-w-max text-xs" style={{ gridTemplateColumns: `64px repeat(${DAYS}, 56px)` }}>
          <div className="sticky left-0 z-10 border-b bg-background" />
          {dates.map((d) => (
            <div key={d} className={`border-b border-l p-1 text-center ${d === today ? 'bg-brand-fill/20 font-semibold' : ''}`}>
              {fmtD(d, { weekday: 'short' })}<br />{fmtD(d, { day: 'numeric', month: 'numeric' })}
            </div>
          ))}
          {b.rooms.map((room) => (
            <div key={room} className="contents">
              <div className="sticky left-0 z-10 flex items-center border-b bg-background px-2 font-medium">{room}</div>
              <div className="relative border-b" style={{ gridColumn: `span ${DAYS}`, height: 40 }}>
                {dates.map((d, i) => (
                  <button key={d} type="button" aria-label={`${room} ${d}`} onClick={() => setForm({ id: rowId(), room, guest: '', phone: '', from: d, to: addDays(d, 1), rate: b.stays.filter((s) => s.room === room).at(-1)?.rate ?? 0, status: 'booking', note: '' })} className={`absolute inset-y-0 border-l hover:bg-muted ${d === today ? 'bg-brand-fill/10' : ''}`} style={{ left: i * 56, width: 56 }} />
                ))}
                {b.stays.filter((s) => s.room === room && s.from < end && s.to > start).map((s) => {
                  const a = Math.max(0, dates.indexOf(s.from) === -1 ? (s.from < start ? 0 : DAYS) : dates.indexOf(s.from))
                  const z = s.to >= end ? DAYS : dates.indexOf(s.to)
                  return (
                    <button key={s.id} type="button" onClick={() => setForm(s)} className={`absolute top-1 bottom-1 overflow-hidden rounded-md border px-1.5 text-left text-[11px] leading-tight ${clash(s) ? 'border-red-500 bg-red-500/20' : COLORS[s.status]}`} style={{ left: a * 56 + (s.from >= start ? 28 : 0) + 1, width: Math.max(20, (z - a) * 56 - (s.from >= start ? 28 : 0) + (s.to < end ? 28 : 0) - 2) }}>
                      <b className="block truncate">{s.guest}</b>
                      <span className="truncate text-muted-foreground">{nights(s)} {t('mlm', 'n')}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t('Ketuk kotak kosong untuk booking baru. Batang mulai tengah hari check-in dan berakhir tengah hari check-out.', 'Tap an empty cell for a new booking. A bar starts at midday of check-in and ends at midday of check-out.')}</p>

      {form && (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between"><p className="font-semibold">{t('Kamar', 'Room')} {form.room} · {nights(form)} {t('malam', 'nights')} · {rp(nights(form) * form.rate)}</p><button type="button" onClick={() => setForm(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('Nama tamu', 'Guest')} numeric={false} value={form.guest} onChange={(v) => setForm({ ...form, guest: v })} />
            <Field label={t('No. HP', 'Phone')} type="tel" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Kamar', 'Room')}<select className={inputCls} value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })}>{b.rooms.map((r) => <option key={r}>{r}</option>)}</select></label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">Check-in<input type="date" className={inputCls} value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value, to: form.to <= e.target.value ? addDays(e.target.value, 1) : form.to })} /></label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">Check-out<input type="date" className={inputCls} value={form.to} min={addDays(form.from, 1)} onChange={(e) => setForm({ ...form, to: e.target.value })} /></label>
            <Field label={t('Harga per malam', 'Rate per night')} value={form.rate ? String(form.rate) : ''} onChange={(v) => setForm({ ...form, rate: num(v) })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">Status<select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}><option value="booking">Booking</option><option value="checkin">Check-in</option><option value="checkout">Check-out</option><option value="batal">{t('Batal', 'Cancelled')}</option></select></label>
            <Field label={t('Catatan', 'Note')} numeric={false} value={form.note} onChange={(v) => setForm({ ...form, note: v })} className="col-span-2" />
          </div>
          {clash(form) && <p className="text-sm text-red-500">{t('Bentrok: kamar ini sudah terisi pada tanggal itu.', 'Clash: this room is already taken on those dates.')}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={save} className="h-9 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{t('Simpan', 'Save')}</button>
            {b.stays.some((s) => s.id === form.id) && <button type="button" onClick={() => (setB({ ...b, stays: b.stays.filter((s) => s.id !== form.id) }), setForm(null))} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hapus', 'Delete')}</button>}
          </div>
        </div>
      )}
      <Note>{t('Data tersimpan di perangkat ini saja.', 'Data stays on this device only.')}</Note>
    </div>
  )
}
