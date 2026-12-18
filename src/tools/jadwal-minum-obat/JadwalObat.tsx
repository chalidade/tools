import { CalendarPlus, Plus, Printer, Trash2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Several medicines → clock times per day (spread over waking hours), a
// printable tick sheet, and an .ics calendar with an alarm for each dose.

interface Med {
  id: string
  name: string
  dose: string
  perDay: number
  when: string
  days: number
}
interface State {
  patient: string
  start: string
  wake: string
  sleep: string
  meds: Med[]
}

const blank = (): State => ({
  patient: '',
  start: todayIso(),
  wake: '06:00',
  sleep: '21:00',
  meds: [
    { id: rowId(), name: 'Amoxicillin 500 mg', dose: '1 kapsul', perDay: 3, when: 'sesudah makan', days: 5 },
    { id: rowId(), name: 'Paracetamol 500 mg', dose: '1 tablet', perDay: 3, when: 'bila demam', days: 3 },
  ],
})

const toMin = (s: string) => {
  const [h, m] = s.split(':').map(Number)
  return h * 60 + (m || 0)
}
const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`

/** Dose times: once = morning; 24 h spacing goes round the clock for ≥ 4×, otherwise spread across waking hours. */
export function times(perDay: number, wake: string, sleep: string) {
  const w = toMin(wake)
  const s = toMin(sleep) > w ? toMin(sleep) : toMin(sleep) + 1440
  if (perDay <= 1) return [hhmm(w + 60)]
  if (perDay >= 4) return Array.from({ length: perDay }, (_, i) => hhmm(w + (i * 1440) / perDay))
  const step = (s - w - 60) / (perDay - 1)
  return Array.from({ length: perDay }, (_, i) => hhmm(w + 60 + i * step - (i * step) % 30))
}

export default function JadwalObat() {
  const t = useT()
  const [s, setS] = useSaved<State>('jadwal-minum-obat', blank)
  const upd = (id: string, p: Partial<Med>) => setS({ ...s, meds: s.meds.map((m) => (m.id === id ? { ...m, ...p } : m)) })
  const slots = s.meds.flatMap((m) => times(m.perDay, s.wake, s.sleep).map((time) => ({ time, m }))).sort((a, b) => a.time.localeCompare(b.time))
  const maxDays = Math.max(1, ...s.meds.map((m) => m.days))
  const dayLabel = (i: number) => {
    const d = new Date(`${s.start}T12:00:00`)
    d.setDate(d.getDate() + i)
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'numeric' })
  }

  const print = () =>
    printHtml(
      t('Jadwal minum obat', 'Medication schedule'),
      `<h1>${t('Jadwal Minum Obat', 'Medication Schedule')} ${escapeHtml(s.patient)}</h1><table><tr><th>${t('Jam', 'Time')}</th><th>${t('Obat', 'Medicine')}</th>${Array.from({ length: maxDays }, (_, i) => `<th style="text-align:center">${dayLabel(i)}</th>`).join('')}</tr>${slots
        .map(({ time, m }) => `<tr><td>${time}</td><td>${escapeHtml(m.name)} · ${escapeHtml(m.dose)}<br><small>${escapeHtml(m.when)}</small></td>${Array.from({ length: maxDays }, (_, i) => `<td style="text-align:center;font-size:16px">${i < m.days ? '☐' : ''}</td>`).join('')}</tr>`)
        .join('')}</table><p>${t('Centang setiap kali obat diminum.', 'Tick each dose when taken.')}</p>`,
    )

  const ics = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
    const date = s.start.replace(/-/g, '')
    const ev = slots
      .map(({ time, m }, i) => `BEGIN:VEVENT\r\nUID:obat-${m.id}-${i}@lab.covatom.com\r\nDTSTAMP:${stamp}\r\nDTSTART:${date}T${time.replace(':', '')}00\r\nDURATION:PT5M\r\nRRULE:FREQ=DAILY;COUNT=${m.days}\r\nSUMMARY:${m.name} ${m.dose}\r\nDESCRIPTION:${m.when}\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:${m.name}\r\nEND:VALARM\r\nEND:VEVENT`)
      .join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//obat//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'jadwal-minum-obat.ics')
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <input className={inputCls} value={s.patient} onChange={(e) => setS({ ...s, patient: e.target.value })} placeholder={t('Nama pasien', 'Patient name')} />
        <label className="text-xs text-muted-foreground">{t('Mulai', 'Start')}<input type="date" className={inputCls} value={s.start} onChange={(e) => setS({ ...s, start: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">{t('Bangun', 'Wake')}<input type="time" className={inputCls} value={s.wake} onChange={(e) => setS({ ...s, wake: e.target.value })} /></label>
        <label className="text-xs text-muted-foreground">{t('Tidur', 'Sleep')}<input type="time" className={inputCls} value={s.sleep} onChange={(e) => setS({ ...s, sleep: e.target.value })} /></label>
      </div>
      <div className="space-y-2">
        {s.meds.map((m) => (
          <div key={m.id} className="grid items-end gap-2 rounded-xl border p-3 sm:grid-cols-[2fr_1fr_6rem_1.5fr_6rem_auto]">
            <label className="text-xs text-muted-foreground">{t('Obat', 'Medicine')}<input className={inputCls} value={m.name} onChange={(e) => upd(m.id, { name: e.target.value })} /></label>
            <label className="text-xs text-muted-foreground">{t('Dosis', 'Dose')}<input className={inputCls} value={m.dose} onChange={(e) => upd(m.id, { dose: e.target.value })} /></label>
            <label className="text-xs text-muted-foreground">{t('× sehari', '× a day')}<select className={inputCls} value={m.perDay} onChange={(e) => upd(m.id, { perDay: Number(e.target.value) })}>{[1, 2, 3, 4, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="text-xs text-muted-foreground">{t('Aturan', 'Instruction')}<input className={inputCls} value={m.when} onChange={(e) => upd(m.id, { when: e.target.value })} /></label>
            <label className="text-xs text-muted-foreground">{t('Hari', 'Days')}<input className={inputCls} inputMode="numeric" value={m.days} onChange={(e) => upd(m.id, { days: Math.min(90, Math.max(1, Number(e.target.value) || 1)) })} /></label>
            <button type="button" onClick={() => setS({ ...s, meds: s.meds.filter((x) => x.id !== m.id) })} className="mb-1 p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, meds: [...s.meds, { id: rowId(), name: '', dose: '1 tablet', perDay: 2, when: 'sesudah makan', days: 7 }] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" /> {t('Tambah obat', 'Add medicine')}</button>
      </div>
      <div className="rounded-xl border">
        {slots.map(({ time, m }, i) => (
          <div key={i} className="flex items-center gap-3 border-t px-3 py-2 first:border-t-0">
            <span className="w-14 font-mono text-lg font-semibold">{time}</span>
            <span className="flex-1 text-sm">{m.name || '—'} · {m.dose}<span className="block text-xs text-muted-foreground">{m.when} · {m.days} {t('hari', 'days')}</span></span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak lembar centang', 'Print tick sheet')}</button>
        <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><CalendarPlus className="size-4" /> {t('Pengingat di kalender (.ics)', 'Calendar reminders (.ics)')}</button>
      </div>
      <Note>{t('Jam dibagi rata di waktu bangun (4× sehari atau lebih: tiap 6 jam atau kurang, sepanjang hari). Ubah sesuai arahan dokter/apoteker; "sebelum makan" biasanya 30–60 menit sebelumnya. File .ics membuat alarm harian di kalender HP.', 'Times are spread over waking hours (4× a day or more: round the clock). Adjust to your doctor’s/pharmacist’s instructions. The .ics file adds daily alarms to your phone calendar.')}</Note>
    </div>
  )
}
