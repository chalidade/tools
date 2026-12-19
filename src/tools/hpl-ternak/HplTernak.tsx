import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'

// Due dates from the mating / AI date, with the usual gestation length and
// spread per species, the heat re-check window (one oestrous cycle later),
// and for dairy cows the dry-off date 60 days before calving.

const SPECIES: { id: string; name: [string, string]; days: number; spread: number; cycle: number; dry?: boolean }[] = [
  { id: 'sapi', name: ['Sapi', 'Cattle'], days: 283, spread: 7, cycle: 21, dry: true },
  { id: 'kerbau', name: ['Kerbau', 'Buffalo'], days: 310, spread: 10, cycle: 21 },
  { id: 'kambing', name: ['Kambing', 'Goat'], days: 150, spread: 5, cycle: 21 },
  { id: 'domba', name: ['Domba', 'Sheep'], days: 147, spread: 5, cycle: 17 },
  { id: 'babi', name: ['Babi', 'Pig'], days: 114, spread: 3, cycle: 21 },
  { id: 'kuda', name: ['Kuda', 'Horse'], days: 340, spread: 15, cycle: 21 },
  { id: 'kelinci', name: ['Kelinci', 'Rabbit'], days: 31, spread: 2, cycle: 0 },
]

const add = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  return d
}
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function HplTernak() {
  const t = useT()
  const [sp, setSp] = useState('sapi')
  const [date, setDate] = useState(todayIso())
  const [name, setName] = useState('')
  const s = SPECIES.find((x) => x.id === sp)!
  const due = add(date, s.days)
  const long = (d: Date) => d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const short = (d: Date) => d.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  const today = new Date()
  const daysPreg = Math.floor((today.getTime() - new Date(`${date}T12:00:00`).getTime()) / 86400000)
  const left = Math.ceil((due.getTime() - today.getTime()) / 86400000)

  const events: [string, Date][] = [
    ...(s.cycle ? [[t('Cek birahi ulang', 'Check for return to heat'), add(date, s.cycle)] as [string, Date]] : []),
    ...(s.dry ? [[t('Kering kandang (sapi perah)', 'Dry off (dairy)'), add(date, s.days - 60)] as [string, Date]] : []),
    [t('Siapkan kandang beranak', 'Prepare the birthing pen'), add(date, s.days - 14)],
    [t('Perkiraan lahir', 'Expected birth'), due],
  ]
  const ics = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
    const label = name || t(s.name[0], s.name[1])
    const ev = events.map(([k, d], i) => `BEGIN:VEVENT\r\nUID:hpl-${isoOf(d)}-${i}@lab.covatom.com\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${isoOf(d).replace(/-/g, '')}\r\nSUMMARY:${label}: ${k}\r\nEND:VEVENT`).join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//hpl-ternak//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'hpl-ternak.ics')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {SPECIES.map((x) => <button key={x.id} type="button" onClick={() => setSp(x.id)} className={`rounded-full border px-3 py-1 text-sm ${sp === x.id ? 'bg-brand-fill text-brand-ink' : ''}`}>{t(x.name[0], x.name[1])}</button>)}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal kawin / IB', 'Mating / AI date')}<input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Nama / nomor ternak', 'Animal name / tag')}<input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></label>
      </div>
      <div className="rounded-xl border p-4">
        <p className="text-xs text-muted-foreground">{t('Perkiraan lahir', 'Expected birth')}</p>
        <p className="text-2xl font-bold">{long(due)}</p>
        <p className="text-sm text-muted-foreground">{t(`Rentang ${short(add(date, s.days - s.spread))} – ${short(add(date, s.days + s.spread))} · lama bunting ±${s.days} hari`, `Range ${short(add(date, s.days - s.spread))} – ${short(add(date, s.days + s.spread))} · gestation ≈${s.days} days`)}</p>
        {daysPreg >= 0 && left >= 0 && <p className="mt-1 text-sm">{t(`Bunting ${daysPreg} hari, ${left} hari lagi`, `${daysPreg} days pregnant, ${left} days to go`)}</p>}
      </div>
      <ol className="space-y-1 text-sm">{events.map(([k, d]) => <li key={k} className="flex justify-between border-t py-2"><span>{k}</span><span className="tabular-nums">{short(d)}</span></li>)}</ol>
      <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><CalendarPlus className="size-4" />{t('Simpan ke kalender (.ics)', 'Add to calendar (.ics)')}</button>
      <Note>{t('Lama bunting rata-rata dan bisa bergeser menurut bangsa ternak, umur dan jumlah anak. Bila ternak birahi lagi sekitar satu siklus setelah kawin, kemungkinan belum bunting. Pastikan kebuntingan dengan pemeriksaan (PKB) oleh petugas.', 'Gestation lengths are averages and vary with breed, age and litter size. If the animal comes back into heat about one cycle after mating, it is likely not pregnant. Confirm with a pregnancy check by a vet or inseminator.')}</Note>
    </div>
  )
}
