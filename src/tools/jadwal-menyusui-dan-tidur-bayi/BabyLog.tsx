import { useState } from 'react'
import { Baby, Droplets, FileSpreadsheet, Milk, Moon, Square, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num } from '@/components/tool/Form'
import { fmtDuration, useNow } from '@/lib/alarm'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Baby log for parents and carers: breastfeeding with a timer per side,
// bottle feeds in ml, naps and night sleep with a running timer, and
// nappies. Shows today's totals, how long since the last feed and which
// side to start next, and a day-by-day timeline with Excel export. Timers
// store their start time, so they survive a closed tab.

type Kind = 'feed' | 'bottle' | 'sleep' | 'diaper'
interface Entry {
  id: string
  kind: Kind
  start: number
  end: number | null
  side?: 'L' | 'R'
  ml?: number
  diaper?: 'wet' | 'dirty' | 'both'
}
interface State {
  baby: string
  log: Entry[]
}
const isoOf = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function BabyLog() {
  const t = useT()
  const [s, setS] = useSaved<State>('jadwal-menyusui-dan-tidur-bayi', () => ({ baby: '', log: [] }))
  const running = s.log.filter((e) => e.end === null)
  const now = useNow(1000)
  const [ml, setMl] = useState('90')
  const [day, setDay] = useState(todayIso())
  const [manual, setManual] = useState({ kind: 'feed' as Kind, time: '', minutes: '15', side: 'L' as 'L' | 'R' })
  const time = (ms: number) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })

  const add = (e: Omit<Entry, 'id'>) => setS({ ...s, log: [{ id: rowId(), ...e }, ...s.log].sort((a, b) => b.start - a.start) })
  // Starting a feed stops another running feed; sleep runs on its own.
  const startTimer = (kind: 'feed' | 'sleep', side?: 'L' | 'R') => {
    const at = Date.now()
    const log = s.log.map((e) => (e.end === null && (kind === 'sleep' ? e.kind === 'sleep' : e.kind === 'feed') ? { ...e, end: at } : e))
    setS({ ...s, log: [{ id: rowId(), kind, start: at, end: null, side }, ...log] })
  }
  const stop = (id: string) => setS({ ...s, log: s.log.map((e) => (e.id === id ? { ...e, end: Date.now() } : e)) })
  const addManual = () => {
    if (!manual.time) return
    const start = new Date(`${day}T${manual.time}:00`).getTime()
    if (manual.kind === 'feed' || manual.kind === 'sleep') add({ kind: manual.kind, start, end: start + num(manual.minutes) * 60_000, side: manual.kind === 'feed' ? manual.side : undefined })
    else if (manual.kind === 'bottle') add({ kind: 'bottle', start, end: start, ml: num(ml) })
    else add({ kind: 'diaper', start, end: start, diaper: 'wet' })
  }

  const dur = (e: Entry) => (e.end ?? now) - e.start
  const dayLog = s.log.filter((e) => isoOf(e.start) === day)
  const feeds = dayLog.filter((e) => e.kind === 'feed' || e.kind === 'bottle')
  const sleepMs = dayLog.filter((e) => e.kind === 'sleep').reduce((a, e) => a + dur(e), 0)
  const lastFeed = s.log.find((e) => e.kind === 'feed' || e.kind === 'bottle')
  const lastBreast = s.log.find((e) => e.kind === 'feed')
  const nextSide = lastBreast?.side === 'L' ? 'R' : 'L'
  const sideName = (x?: 'L' | 'R') => (x === 'L' ? t('kiri', 'left') : x === 'R' ? t('kanan', 'right') : '')
  const diaperName = (d?: Entry['diaper']) => (d === 'wet' ? t('basah', 'wet') : d === 'dirty' ? t('kotor (BAB)', 'dirty') : t('basah + kotor', 'wet + dirty'))
  const label = (e: Entry) =>
    e.kind === 'feed' ? t(`Menyusui ${sideName(e.side)}`, `Breastfeed ${sideName(e.side)}`) : e.kind === 'bottle' ? t(`Botol ${e.ml} ml`, `Bottle ${e.ml} ml`) : e.kind === 'sleep' ? t('Tidur', 'Sleep') : t(`Popok ${diaperName(e.diaper)}`, `Nappy ${diaperName(e.diaper)}`)
  const exportXlsx = () =>
    saveXlsx(`catatan-bayi-${todayIso()}.xlsx`, [
      { name: t('Catatan', 'Log'), rows: [[t('Tanggal', 'Date'), t('Mulai', 'Start'), t('Selesai', 'End'), t('Jenis', 'Type'), t('Durasi (menit)', 'Minutes'), 'ml'], ...s.log.slice().reverse().map((e) => [isoOf(e.start), time(e.start), e.end && e.end !== e.start ? time(e.end) : '', label(e), e.kind === 'feed' || e.kind === 'sleep' ? Math.round(dur(e) / 60000) : '', e.ml ?? ''])] },
    ])
  const btn = 'inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium'

  return (
    <div className="space-y-5">
      <div className="w-56"><Field label={t('Nama bayi (opsional)', 'Baby’s name (optional)')} numeric={false} value={s.baby} onChange={(v) => setS({ ...s, baby: v })} /></div>

      {running.length > 0 && (
        <div className="space-y-2">
          {running.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-3 rounded-xl bg-brand-fill p-3 text-brand-ink">
              <span className="font-medium">{label(e)} · {t('mulai', 'since')} {time(e.start)}</span>
              <span className="font-mono text-2xl font-bold tabular-nums">{fmtDuration(dur(e))}</span>
              <button type="button" onClick={() => stop(e.id)} className="inline-flex h-10 items-center gap-1 rounded-lg bg-black/80 px-3 text-sm text-white"><Square className="size-4" />{t('Selesai', 'Stop')}</button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" onClick={() => startTimer('feed', 'L')} className={`${btn} ${nextSide === 'L' ? 'border-brand-2' : ''}`}><Baby className="size-4" />{t('Susui kiri', 'Feed left')}</button>
        <button type="button" onClick={() => startTimer('feed', 'R')} className={`${btn} ${nextSide === 'R' ? 'border-brand-2' : ''}`}><Baby className="size-4" />{t('Susui kanan', 'Feed right')}</button>
        <button type="button" onClick={() => startTimer('sleep')} disabled={running.some((e) => e.kind === 'sleep')} className={`${btn} disabled:opacity-50`}><Moon className="size-4" />{t('Mulai tidur', 'Start sleep')}</button>
        <div className="flex gap-1">
          <input className={`${inputCls} h-12 w-16`} inputMode="numeric" value={ml} onChange={(e) => setMl(e.target.value)} aria-label="ml" />
          <button type="button" onClick={() => num(ml) > 0 && add({ kind: 'bottle', start: Date.now(), end: Date.now(), ml: num(ml) })} className={`${btn} flex-1`}><Milk className="size-4" />{t('Botol', 'Bottle')}</button>
        </div>
        <button type="button" onClick={() => add({ kind: 'diaper', start: Date.now(), end: Date.now(), diaper: 'wet' })} className={btn}><Droplets className="size-4" />{t('Popok basah', 'Wet nappy')}</button>
        <button type="button" onClick={() => add({ kind: 'diaper', start: Date.now(), end: Date.now(), diaper: 'dirty' })} className={btn}><Droplets className="size-4" />{t('Popok kotor', 'Dirty nappy')}</button>
        <button type="button" onClick={() => add({ kind: 'diaper', start: Date.now(), end: Date.now(), diaper: 'both' })} className={btn}><Droplets className="size-4" />{t('Basah + kotor', 'Wet + dirty')}</button>
      </div>
      <p className="text-sm">
        {lastFeed ? t(`Terakhir menyusu ${fmtDuration(now - lastFeed.start)} lalu (${time(lastFeed.start)}).`, `Last fed ${fmtDuration(now - lastFeed.start)} ago (${time(lastFeed.start)}).`) : t('Belum ada catatan menyusu.', 'No feeds logged yet.')}{' '}
        {lastBreast && t(`Berikutnya mulai dari payudara ${sideName(nextSide)}.`, `Start on the ${sideName(nextSide)} side next.`)}
      </p>

      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></label>
        <button type="button" onClick={exportXlsx} disabled={!s.log.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Menyusu', 'Feeds')} value={String(feeds.length)} sub={t(`${Math.round(dayLog.filter((e) => e.kind === 'feed').reduce((a, e) => a + dur(e), 0) / 60000)} menit · ${dayLog.reduce((a, e) => a + (e.ml ?? 0), 0)} ml botol`, `${Math.round(dayLog.filter((e) => e.kind === 'feed').reduce((a, e) => a + dur(e), 0) / 60000)} min · ${dayLog.reduce((a, e) => a + (e.ml ?? 0), 0)} ml bottle`)} />
        <Stat label={t('Tidur', 'Sleep')} value={`${Math.floor(sleepMs / 3_600_000)}:${String(Math.floor((sleepMs % 3_600_000) / 60_000)).padStart(2, '0')}`} sub={t('jam:menit', 'h:min')} />
        <Stat label={t('Popok basah', 'Wet nappies')} value={String(dayLog.filter((e) => e.kind === 'diaper' && e.diaper !== 'dirty').length)} />
        <Stat label={t('Popok kotor', 'Dirty nappies')} value={String(dayLog.filter((e) => e.kind === 'diaper' && e.diaper !== 'wet').length)} />
      </Stats>
      <ul className="divide-y rounded-xl border text-sm">
        {dayLog.map((e) => (
          <li key={e.id} className="flex items-center gap-3 p-2">
            <span className="w-24 tabular-nums text-muted-foreground">{time(e.start)}{e.end && e.end !== e.start ? `–${time(e.end)}` : ''}</span>
            <span className="flex-1">{label(e)}</span>
            {(e.kind === 'feed' || e.kind === 'sleep') && <span className="tabular-nums text-muted-foreground">{fmtDuration(dur(e))}</span>}
            <button type="button" onClick={() => setS({ ...s, log: s.log.filter((x) => x.id !== e.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
        {!dayLog.length && <li className="p-3 text-muted-foreground">{t('Belum ada catatan di tanggal ini.', 'Nothing logged on this date.')}</li>}
      </ul>
      <details className="rounded-xl border p-3 text-sm">
        <summary className="cursor-pointer">{t('Catat yang terlewat', 'Log something you missed')}</summary>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jenis', 'Type')}<select className={inputCls} value={manual.kind} onChange={(e) => setManual({ ...manual, kind: e.target.value as Kind })}><option value="feed">{t('Menyusui', 'Breastfeed')}</option><option value="bottle">{t('Botol', 'Bottle')}</option><option value="sleep">{t('Tidur', 'Sleep')}</option><option value="diaper">{t('Popok', 'Nappy')}</option></select></label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jam', 'Time')}<input type="time" className={inputCls} value={manual.time} onChange={(e) => setManual({ ...manual, time: e.target.value })} /></label>
          {(manual.kind === 'feed' || manual.kind === 'sleep') && <div className="w-24"><Field label={t('Menit', 'Minutes')} value={manual.minutes} onChange={(v) => setManual({ ...manual, minutes: v })} /></div>}
          {manual.kind === 'feed' && <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Sisi', 'Side')}<select className={inputCls} value={manual.side} onChange={(e) => setManual({ ...manual, side: e.target.value as 'L' | 'R' })}><option value="L">{t('Kiri', 'Left')}</option><option value="R">{t('Kanan', 'Right')}</option></select></label>}
          <button type="button" onClick={addManual} disabled={!manual.time} className="h-10 rounded-lg border px-3 text-sm disabled:opacity-50">{t('Tambah', 'Add')}</button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t('Dicatat pada tanggal yang dipilih di atas. Untuk botol, jumlah ml diambil dari kotak di samping tombol Botol.', 'Logged on the date chosen above. For a bottle, the ml comes from the box next to the Bottle button.')}</p>
      </details>
      <Note>{t('Catatan ini membantu mengingat dan menjawab pertanyaan bidan atau dokter, bukan alat diagnosis. Hubungi tenaga kesehatan bila bayi jarang menyusu, popok basah sedikit, atau kamu khawatir. Data tersimpan di perangkat ini saja.', 'This log helps you remember and answer your midwife’s or doctor’s questions; it is not a diagnostic tool. Contact a health worker if the baby feeds rarely, has few wet nappies, or you are worried. Data stays on this device only.')}</Note>
    </div>
  )
}
