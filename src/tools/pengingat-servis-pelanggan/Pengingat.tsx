import { useState } from 'react'
import { CalendarPlus, Check, FileDown, MessageCircle, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, num } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { addDaysIso, waNumber } from '@/tools/nota-laundry/receipt'

// Service reminders for AC (or any) technicians: customers with their
// units, last service date and interval → the next due date, sorted with
// overdue and this-week first; a WhatsApp reminder with a ready message,
// "serviced today" to roll the date on, and CSV / calendar (.ics) export.
// Everything stays on this device.

interface Cust { id: string; name: string; phone: string; addr: string; units: string; last: string; months: string; note: string }
interface S { shop: string; template: string; list: Cust[] }

const dueOf = (c: Cust) => addDaysIso(c.last || todayIso(), Math.round((num(c.months) || 3) * 30.4))
const daysTo = (iso: string) => Math.round((new Date(`${iso}T12:00`).getTime() - new Date(`${todayIso()}T12:00`).getTime()) / 86400000)

export default function Pengingat() {
  const t = useT()
  const [s, setS] = useSaved<S>('pengingat-servis-pelanggan', () => ({ shop: '', template: 'Halo {nama}, sudah {bulan} bulan sejak AC di {alamat} terakhir dicuci. Mau dijadwalkan cuci AC minggu ini? — {usaha}', list: [] }))
  const blank = (): Cust => ({ id: rowId(), name: '', phone: '', addr: '', units: '', last: todayIso(), months: '3', note: '' })
  const [d, setD] = useState<Cust>(blank)
  const [q, setQ] = useState('')
  const rows = s.list
    .map((c) => ({ c, due: dueOf(c), left: daysTo(dueOf(c)) }))
    .filter((r) => !q || `${r.c.name} ${r.c.addr} ${r.c.phone}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.left - b.left)
  const overdue = rows.filter((r) => r.left < 0).length
  const week = rows.filter((r) => r.left >= 0 && r.left <= 7).length
  const dmy = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const msg = (c: Cust) => s.template.replace(/\{nama\}/g, c.name).replace(/\{alamat\}/g, c.addr || 'rumah').replace(/\{bulan\}/g, c.months).replace(/\{usaha\}/g, s.shop).replace(/\{unit\}/g, c.units)
  const set = (k: keyof Cust) => (v: string) => setD({ ...d, [k]: v })
  const csv = () => downloadBlob(new Blob(['\ufeffnama,telepon,alamat,unit,servis_terakhir,interval_bulan,jatuh_tempo,catatan\n' + s.list.map((c) => [c.name, c.phone, c.addr, c.units, c.last, c.months, dueOf(c), c.note].map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\n')], { type: 'text/csv' }), 'pelanggan-servis.csv')
  const ics = () => {
    const esc = (v: string) => v.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')
    const ev = s.list.map((c) => { const dt = dueOf(c).replace(/-/g, ''); return `BEGIN:VEVENT\r\nUID:${c.id}-${dt}@toowl\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z\r\nDTSTART;VALUE=DATE:${dt}\r\nSUMMARY:${esc(`Servis ${c.name}`)}\r\nDESCRIPTION:${esc([c.phone, c.addr, c.units, c.note].filter(Boolean).join(' · '))}\r\nEND:VEVENT` }).join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//servis//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'jadwal-servis.ics')
  }

  return (
    <div className="space-y-5">
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{t('Pelanggan baru', 'New customer')}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Nama', 'Name')} numeric={false} value={d.name} onChange={set('name')} />
          <Field label="WhatsApp" numeric={false} value={d.phone} onChange={set('phone')} />
          <Field label={t('Alamat', 'Address')} numeric={false} value={d.addr} onChange={set('addr')} />
          <Field label={t('Unit (mis. 2× AC 1 PK)', 'Units (e.g. 2× 1 HP AC)')} numeric={false} value={d.units} onChange={set('units')} />
          <Field label={t('Servis terakhir', 'Last service')} type="date" numeric={false} value={d.last} onChange={set('last')} />
          <Field label={t('Interval (bulan)', 'Interval (months)')} value={d.months} onChange={set('months')} />
          <div className="col-span-2"><Field label={t('Catatan', 'Note')} numeric={false} value={d.note} onChange={set('note')} /></div>
        </div>
        <button type="button" disabled={!d.name.trim()} onClick={() => { setS({ ...s, list: [...s.list, d] }); setD(blank()) }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Plus className="size-4" />{t('Tambah pelanggan', 'Add customer')}</button>
      </fieldset>
      <Stats cols={3}>
        <Stat label={t('Pelanggan', 'Customers')} value={String(s.list.length)} />
        <Stat label={t('Lewat jadwal', 'Overdue')} value={String(overdue)} tone={overdue ? 'bad' : undefined} />
        <Stat label={t('Jatuh tempo 7 hari', 'Due within 7 days')} value={String(week)} tone={week ? 'good' : undefined} />
      </Stats>
      {s.list.length > 0 && <input className="h-10 w-full rounded-lg border bg-background px-3 text-sm" placeholder={t('Cari nama, alamat, nomor…', 'Search name, address, number…')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Cari', 'Search')} />}
      <div className="space-y-2">
        {rows.map(({ c, due, left }) => (
          <div key={c.id} className={`flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm ${left < 0 ? 'border-red-500/60' : left <= 7 ? 'border-[var(--brand-2)]' : ''}`}>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{c.name} <span className="text-xs font-normal text-muted-foreground">{c.units}</span></p>
              <p className="truncate text-xs text-muted-foreground">{[c.phone, c.addr, c.note].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="text-right">
              <p className={left < 0 ? 'text-red-500' : ''}>{dmy(due)}</p>
              <p className="text-xs text-muted-foreground">{left < 0 ? t(`lewat ${-left} hari`, `${-left} days overdue`) : left === 0 ? t('hari ini', 'today') : t(`${left} hari lagi`, `in ${left} days`)}</p>
            </div>
            <div className="flex gap-1">
              <a href={c.phone ? `https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(msg(c))}` : undefined} target="_blank" rel="noreferrer" aria-label={t('Ingatkan lewat WhatsApp', 'Remind on WhatsApp')} className={`grid size-9 place-items-center rounded-lg border ${c.phone ? '' : 'pointer-events-none opacity-40'}`}><MessageCircle className="size-4" /></a>
              <button type="button" onClick={() => setS({ ...s, list: s.list.map((x) => (x.id === c.id ? { ...x, last: todayIso() } : x)) })} aria-label={t('Sudah servis hari ini', 'Serviced today')} title={t('Sudah servis hari ini', 'Serviced today')} className="grid size-9 place-items-center rounded-lg border"><Check className="size-4" /></button>
              <button type="button" onClick={() => setS({ ...s, list: s.list.filter((x) => x.id !== c.id) })} aria-label={t('Hapus', 'Delete')} className="grid size-9 place-items-center rounded-lg border text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
      </div>
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer text-sm font-medium">{t('Pesan pengingat', 'Reminder message')}</summary>
        <div className="mt-3 space-y-3">
          <Field label={t('Nama usaha', 'Business name')} numeric={false} value={s.shop} onChange={(v) => setS({ ...s, shop: v })} />
          <textarea className="min-h-20 w-full rounded-lg border bg-background p-2 text-sm" value={s.template} onChange={(e) => setS({ ...s, template: e.target.value })} aria-label={t('Templat pesan', 'Message template')} />
          <p className="text-xs text-muted-foreground">{t('Kode: {nama} {alamat} {unit} {bulan} {usaha}', 'Codes: {nama} name, {alamat} address, {unit} units, {bulan} months, {usaha} business')}</p>
        </div>
      </details>
      {s.list.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><CalendarPlus className="size-4" />{t('Ke kalender (.ics)', 'To calendar (.ics)')}</button>
          <button type="button" onClick={csv} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileDown className="size-4" />CSV</button>
        </div>
      )}
      <Note>{t('Data pelanggan hanya tersimpan di perangkat ini. Ekspor CSV secara berkala sebagai cadangan, dan impor .ics ke Google Calendar agar ponsel mengingatkan pada tanggal jatuh tempo.', 'Customer data is kept on this device only. Export CSV regularly as a backup, and import the .ics into Google Calendar so your phone reminds you on each due date.')}</Note>
    </div>
  )
}
