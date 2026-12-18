import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarPlus, Moon, Pause, Play, Plus, RotateCcw, SkipForward, Sun, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { playTone, ringUntilStopped, unlockAudio, useNow, useWakeLock, backgroundNote, fmtDuration } from '@/lib/alarm'
import { downloadBlob } from '@/lib/download'
import { locale, useLang, useT } from '@/lib/i18n'
import { CITIES, INDONESIA, agendaAt, clock, commonWindows, icsFile, instantAt, inviteText, offsetLabel, offsetMin, partsIn, type City } from './zona'

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const today = () => new Date().toLocaleDateString('en-CA')
const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}.${String(min % 60).padStart(2, '0')}`

export default function ZonaWaktu() {
  const t = useT()
  const [tab, setTab] = useState<'zone' | 'timer'>('zone')
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Tampilan', 'View')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'zone', label: t('Zona waktu', 'Time zones') },
          { value: 'timer', label: t('Timer agenda rapat', 'Meeting agenda timer') },
        ]}
      />
      {tab === 'zone' ? <Zones /> : <AgendaTimer />}
    </div>
  )
}

function Zones() {
  const t = useT()
  const lang = useLang()
  const nameOf = (c: City) => (lang === 'en' ? c.en : c.id)
  const byZone = (z: string) => CITIES.find((c) => c.zone === z)!
  const [zones, setZones] = useState<string[]>(['Asia/Jakarta', 'Asia/Singapore', 'Europe/London'])
  const [date, setDate] = useState(today)
  const [minute, setMinute] = useState(() => {
    const n = new Date()
    return Math.round((n.getHours() * 60 + n.getMinutes()) / 15) * 15 % 1440
  })
  const [from, setFrom] = useState(9)
  const [to, setTo] = useState(17)
  const [weekdays, setWeekdays] = useState(true)
  const [title, setTitle] = useState('')
  const [dur, setDur] = useState(60)
  const [link, setLink] = useState('')
  const [agenda, setAgenda] = useState('')
  const base = zones[0]

  const [y, m, d] = date.split('-').map(Number)
  const start = useMemo(() => (y ? instantAt(base ?? 'Asia/Jakarta', y, m, d, Math.floor(minute / 60), minute % 60) : Date.now()), [y, m, d, minute, base])
  const work = { from, to }
  const windows = useMemo(() => (zones.length && y ? commonWindows(zones, base, date, work, weekdays) : []), [zones, base, date, from, to, weekdays]) // eslint-disable-line react-hooks/exhaustive-deps

  const addable = CITIES.filter((c) => !zones.includes(c.zone))
  const rows = zones.map((z) => {
    const p = partsIn(start, z)
    const wk = p.h + p.min / 60
    return { z, p, ok: wk >= from && wk < to && (!weekdays || (p.dow >= 1 && p.dow <= 5)), night: p.h >= 21 || p.h < 6, off: offsetMin(start, z) }
  })
  const inv = inviteText({
    title,
    start,
    durationMin: dur,
    zones: zones.map((z) => ({ zone: z, name: nameOf(byZone(z)) })),
    locale: locale(),
    link: link.trim() || undefined,
    agenda: agenda.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
  })
  const dayTag = (p: { y: number; m: number; d: number }) => {
    const ref = partsIn(start, base)
    const diff = Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(ref.y, ref.m - 1, ref.d)) / 86_400_000)
    return diff === 0 ? '' : diff > 0 ? t(' (besok)', ' (next day)') : t(' (kemarin)', ' (previous day)')
  }

  return (
    <>
      <section className="space-y-3 rounded-2xl border p-4">
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-40 flex-1 space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tambah kota', 'Add a city')}
            <select
              className={field}
              value=""
              onChange={(e) => e.target.value && setZones((c) => [...c, e.target.value])}
            >
              <option value="">{t('Pilih kota…', 'Choose a city…')}</option>
              {addable.map((c) => (
                <option key={c.zone} value={c.zone}>
                  {nameOf(c)}
                </option>
              ))}
            </select>
          </label>
          <Button variant="outline" size="sm" onClick={() => setZones((c) => [...c, ...INDONESIA.filter((z) => !c.includes(z))])}>
            <Plus /> WIB · WITA · WIT
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tanggal (di kota pertama)', 'Date (in the first city)')}
            <input type="date" className={field} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
            {t('Jam di kota pertama', 'Time in the first city')}: <b className="text-foreground">{hhmm(minute)}</b>
            <input type="range" min={0} max={1425} step={15} value={minute} onChange={(e) => setMinute(+e.target.value)} className="block w-full" aria-label={t('Geser jam', 'Slide the time')} />
          </label>
        </div>
      </section>

      <section className="space-y-2">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">{t('Tambahkan kota untuk mulai.', 'Add a city to begin.')}</p>}
        {rows.map((r, i) => {
          const c = byZone(r.z)
          return (
            <div key={r.z} className={`flex items-center gap-3 rounded-xl border p-3 ${r.ok ? 'border-emerald-500/50 bg-emerald-500/5' : ''}`}>
              {r.night ? <Moon className="size-5 shrink-0 text-muted-foreground" /> : <Sun className="size-5 shrink-0 text-amber-500" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {nameOf(c)} {c.tag && <span className="text-xs text-muted-foreground">{c.tag}</span>}
                  {i === 0 && <span className="ml-1 text-xs text-muted-foreground">· {t('acuan', 'reference')}</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {offsetLabel(r.off)} · {new Date(Date.UTC(r.p.y, r.p.m - 1, r.p.d)).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}
                  {dayTag(r.p)}
                </p>
              </div>
              <p className="text-xl font-semibold tabular-nums">{clock(r.p)}</p>
              <span className={`hidden text-xs sm:inline ${r.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}`}>{r.ok ? t('jam kerja', 'working hours') : t('di luar jam kerja', 'outside work hours')}</span>
              <Button variant="ghost" size="icon" aria-label={t('Hapus', 'Remove')} onClick={() => setZones((cur) => cur.filter((z) => z !== r.z))}>
                <X />
              </Button>
            </div>
          )
        })}
      </section>

      <section className="space-y-3 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">{t('Cari waktu yang cocok untuk semua', 'Find a time that suits everyone')}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Jam kerja dari', 'Work hours from')}
            <input type="number" min={0} max={23} className={field + ' w-24'} value={from} onChange={(e) => setFrom(Math.max(0, Math.min(23, +e.target.value || 0)))} />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('sampai', 'to')}
            <input type="number" min={1} max={24} className={field + ' w-24'} value={to} onChange={(e) => setTo(Math.max(1, Math.min(24, +e.target.value || 0)))} />
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" checked={weekdays} onChange={(e) => setWeekdays(e.target.checked)} />
            {t('Hanya Senin–Jumat', 'Mon–Fri only')}
          </label>
        </div>
        {zones.length < 2 ? (
          <p className="text-sm text-muted-foreground">{t('Tambahkan minimal dua kota.', 'Add at least two cities.')}</p>
        ) : windows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('Tidak ada jam yang jatuh di jam kerja semua kota pada tanggal ini. Coba longgarkan jam kerja atau ganti tanggal.', 'No hour falls inside every city’s working hours on this date. Widen the hours or change the date.')}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {windows.map(([a, b]) => {
              const pa = partsIn(a, base)
              const pb = partsIn(b, base)
              return (
                <Button key={a} variant="outline" size="sm" onClick={() => setMinute(pa.h * 60 + pa.min)}>
                  {clock(pa)}–{clock(pb)} <span className="text-muted-foreground">{nameOf(byZone(base))}</span>
                </Button>
              )
            })}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">{t('Undangan rapat', 'Meeting invitation')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
            {t('Judul', 'Title')}
            <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Durasi (menit)', 'Duration (minutes)')}
            <input type="number" min={5} step={5} className={field} value={dur} onChange={(e) => setDur(Math.max(5, +e.target.value || 5))} />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tautan rapat (opsional)', 'Meeting link (optional)')}
            <input className={field} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
            {t('Agenda (satu per baris, opsional)', 'Agenda (one per line, optional)')}
            <textarea className={field} rows={3} value={agenda} onChange={(e) => setAgenda(e.target.value)} />
          </label>
        </div>
        <pre className="whitespace-pre-wrap rounded-xl bg-muted/60 p-3 text-xs">{inv}</pre>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={inv} label={t('Salin undangan', 'Copy invitation')} variant="outline" />
          <Button
            variant="outline"
            onClick={() =>
              downloadBlob(
                new Blob([icsFile({ title, start, durationMin: dur, description: inv, location: link.trim() || undefined, uid: `${start}-${Math.random().toString(36).slice(2, 8)}` })], { type: 'text/calendar;charset=utf-8' }),
                'rapat.ics',
              )
            }
          >
            <CalendarPlus /> {t('Unduh .ics', 'Download .ics')}
          </Button>
        </div>
      </section>
    </>
  )
}

interface Item {
  id: number
  title: string
  minutes: number
}

function AgendaTimer() {
  const t = useT()
  const stage = useStage({ landscape: false })
  const [items, setItems] = useState<Item[]>([
    { id: 1, title: t('Pembukaan', 'Opening'), minutes: 5 },
    { id: 2, title: t('Pembahasan utama', 'Main discussion'), minutes: 30 },
    { id: 3, title: t('Tanya jawab dan penutup', 'Q&A and wrap-up'), minutes: 10 },
  ])
  const [running, setRunning] = useState(false)
  const [base, setBase] = useState(0) // ms elapsed before the current run
  const [since, setSince] = useState(0)
  const now = useNow(250, running)
  const idc = useRef(10)
  const stopRing = useRef<null | (() => void)>(null)
  useWakeLock(running)

  const elapsed = (base + (running ? now - since : 0)) / 1000
  const total = items.reduce((a, i) => a + Math.max(0, i.minutes), 0) * 60
  const cur = agendaAt(items, elapsed)
  const finished = items.length > 0 && elapsed >= total
  const lastIndex = useRef(0)

  useEffect(() => {
    if (!running) return
    if (finished) {
      setRunning(false)
      setBase(total * 1000)
      stopRing.current?.()
      stopRing.current = ringUntilStopped('bell', 0.6, 30_000)
    } else if (cur.index !== lastIndex.current) {
      lastIndex.current = cur.index
      playTone('chime', 0.6)
    }
  }, [running, finished, cur.index, total])
  useEffect(() => () => stopRing.current?.(), [])

  function start() {
    unlockAudio()
    stopRing.current?.()
    stopRing.current = null
    if (finished) reset()
    setSince(Date.now())
    setRunning(true)
  }
  function pause() {
    setBase((b) => b + Date.now() - since)
    setRunning(false)
  }
  function reset() {
    stopRing.current?.()
    stopRing.current = null
    setRunning(false)
    setBase(0)
    lastIndex.current = 0
  }
  function skip() {
    // Jump to the start of the next item.
    let acc = 0
    for (let i = 0; i < items.length; i++) {
      acc += items[i].minutes * 60
      if (elapsed < acc) {
        setBase(acc * 1000)
        setSince(Date.now())
        return
      }
    }
  }
  const patch = (id: number, p: Partial<Item>) => setItems((c) => c.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const item = items[cur.index]
  const over = finished
  const pct = total ? Math.min(100, (elapsed / total) * 100) : 0

  return (
    <>
      <Stage stage={stage} title={t('Timer agenda rapat', 'Meeting agenda timer')} className="space-y-4 rounded-2xl border p-5">
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-muted-foreground">
            {over ? t('Rapat selesai', 'Meeting over') : t(`Mata acara ${cur.index + 1} dari ${items.length}`, `Item ${cur.index + 1} of ${items.length}`)}
          </p>
          <p className={`${stage.full ? 'text-5xl' : 'text-2xl'} font-semibold`}>{item?.title || '–'}</p>
          <p className={`${stage.full ? 'text-[9rem] leading-none' : 'text-6xl'} font-semibold tabular-nums ${cur.left <= 60 && !over ? 'text-destructive' : ''}`}>{fmtDuration(cur.left * 1000)}</p>
          {items[cur.index + 1] && !over && (
            <p className="text-sm text-muted-foreground">
              {t('Berikutnya', 'Next')}: {items[cur.index + 1].title} ({items[cur.index + 1].minutes} {t('menit', 'min')})
            </p>
          )}
          <div className="h-2 w-full max-w-xl overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">
            {fmtDuration(elapsed * 1000)} / {fmtDuration(total * 1000)}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {running ? (
            <Button onClick={pause}>
              <Pause /> {t('Jeda', 'Pause')}
            </Button>
          ) : (
            <Button onClick={start} disabled={!items.length}>
              <Play /> {base > 0 && !finished ? t('Lanjut', 'Resume') : t('Mulai', 'Start')}
            </Button>
          )}
          <Button variant="outline" onClick={skip} disabled={!running || over}>
            <SkipForward /> {t('Lewati', 'Skip')}
          </Button>
          <Button variant="outline" onClick={reset}>
            <RotateCcw /> {t('Ulang', 'Reset')}
          </Button>
          {!stage.full && <StageButton onClick={stage.enter} />}
        </div>
      </Stage>

      <section className="space-y-2 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">{t('Mata acara', 'Agenda items')}</h2>
        {items.map((i) => (
          <div key={i.id} className="grid grid-cols-[1fr_5rem_auto] items-center gap-2">
            <input className={field} aria-label={t('Mata acara', 'Item')} value={i.title} onChange={(e) => patch(i.id, { title: e.target.value })} />
            <input type="number" min={1} className={field} aria-label={t('Menit', 'Minutes')} value={i.minutes} onChange={(e) => patch(i.id, { minutes: Math.max(1, Math.round(+e.target.value || 1)) })} />
            <Button variant="ghost" size="icon" aria-label={t('Hapus', 'Remove')} onClick={() => setItems((c) => c.filter((x) => x.id !== i.id))}>
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setItems((c) => [...c, { id: ++idc.current, title: '', minutes: 10 }])}>
          <Plus /> {t('Tambah', 'Add')}
        </Button>
        <p className="text-xs text-muted-foreground">
          {t('Total', 'Total')}: {total / 60} {t('menit', 'min')}. {backgroundNote()}
        </p>
      </section>
    </>
  )
}

