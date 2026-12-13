import { useMemo, useRef, useState } from 'react'
import { CalendarPlus, ChevronLeft, ChevronRight, Download, Printer, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BackupBar } from '@/components/tool/BackupBar'
import { SyncPanel } from '@/components/tool/SyncPanel'
import { collection, useCollection } from '@/lib/sync'
import { downloadBlob } from '@/lib/download'
import { printElement } from '@/lib/print'
import { pageUrl } from '@/lib/route'
import { locale, useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { monthCells, monthGrid, MONTHS, WEEKDAYS, yearHolidays } from '../kalender-cetak/calendar'
import { HIJRI_MONTHS, toHijri } from '../hijriah/hijri'
import { holidayName } from './holidays'
import { COL, eventsOn, fromIcs, isoWeek, newId, toIcs, type CalEvent } from './events'

const store = collection<CalEvent>(COL)
const pad = (n: number) => String(n).padStart(2, '0')
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const EMPTY = (date: string): CalEvent => ({ id: '', date, time: '', title: '', note: '', yearly: false })

export function MonthView() {
  const t = useT()
  const en = useLang() === 'en'
  const lang = useLang()
  const [events, loaded] = useCollection<CalEvent>(COL)
  const [selected, setSelected] = useState(todayIso)
  const [ym, setYm] = useState(() => ({ y: +selected.slice(0, 4), m: +selected.slice(5, 7) }))
  const [draft, setDraft] = useState<CalEvent | null>(null)
  const [mondayFirst, setMondayFirst] = useState(false)
  const [msg, setMsg] = useState('')
  const sheet = useRef<HTMLDivElement>(null)
  const file = useRef<HTMLInputElement>(null)

  const hol = useMemo(() => yearHolidays(ym.y), [ym.y])
  const cells = useMemo(() => monthCells(ym.y, ym.m, { hijri: true, pasaran: true }, hol), [ym, hol])
  const rows = useMemo(() => monthGrid(cells, mondayFirst), [cells, mondayFirst])
  const heads = mondayFirst ? [...WEEKDAYS.slice(1), WEEKDAYS[0]] : WEEKDAYS
  const today = todayIso()

  const go = (delta: number) =>
    setYm(({ y, m }) => {
      const d = new Date(Date.UTC(y, m - 1 + delta, 1))
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 }
    })
  const jump = (iso: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return
    setSelected(iso)
    setYm({ y: +iso.slice(0, 4), m: +iso.slice(5, 7) })
    setDraft(null)
  }

  const sel = cells.find((c) => c.iso === selected)
  const selDate = new Date(Date.UTC(+selected.slice(0, 4), +selected.slice(5, 7) - 1, +selected.slice(8)))
  const selHijri = toHijri(selDate)
  const selHol = yearHolidays(+selected.slice(0, 4)).get(selected)
  const selEvents = eventsOn(events, selected)
  const monthEvents = useMemo(() => {
    const prefix = `${ym.y}-${pad(ym.m)}-`
    return cells.flatMap((c) => eventsOn(events, c.iso).map((e) => ({ day: c.iso, e }))).filter((x) => x.day.startsWith(prefix))
  }, [cells, events, ym])

  async function save() {
    if (!draft || !draft.title.trim()) return
    const e = { ...draft, id: draft.id || newId(), title: draft.title.trim(), note: draft.note.trim() }
    await store.put(e.id, e)
    setDraft(null)
  }

  async function importIcs(f: File | undefined) {
    if (!f) return
    const list = fromIcs(await f.text())
    if (list.length) await store.putMany(list.map((e) => ({ id: e.id, v: e })))
    setMsg(list.length ? t(`${list.length} acara diimpor.`, `${list.length} events imported.`) : t('Tidak ada acara di file itu.', 'No events in that file.'))
    if (list[0]) jump(list[0].date)
  }

  const fullDate = selDate.toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const input = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label={t('Bulan sebelumnya', 'Previous month')} onClick={() => go(-1)}>
          <ChevronLeft />
        </Button>
        <h2 className="min-w-44 text-center text-lg font-semibold">
          {MONTHS[ym.m - 1][en ? 1 : 0]} {ym.y}
        </h2>
        <Button variant="outline" size="icon" aria-label={t('Bulan berikutnya', 'Next month')} onClick={() => go(1)}>
          <ChevronRight />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => jump(today)}>
          {t('Hari ini', 'Today')}
        </Button>
        <label className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" checked={mondayFirst} onChange={(e) => setMondayFirst(e.target.checked)} />
          {t('Mulai Senin', 'Monday first')}
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          {t('Lompat ke', 'Go to')}
          <input type="date" className="rounded-lg border bg-background px-2 py-1.5 text-sm text-foreground" value={selected} onChange={(e) => jump(e.target.value)} />
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div ref={sheet} className="space-y-3">
          <h2 className="hidden text-xl font-semibold print:block">
            {MONTHS[ym.m - 1][en ? 1 : 0]} {ym.y}
          </h2>
          <div className="overflow-hidden rounded-xl border">
            <div className="grid grid-cols-[2rem_repeat(7,minmax(0,1fr))] bg-muted/50 text-center font-mono text-[11px] uppercase text-muted-foreground">
              <span className="py-2" title={t('Minggu ke-', 'Week')}>
                #
              </span>
              {heads.map((w, i) => (
                <span key={i} className={cn('py-2', w[0] === 'Min' && 'text-destructive print-red')}>
                  {w[en ? 1 : 0]}
                </span>
              ))}
            </div>
            {rows.map((row, r) => {
              const ref = row.find((c) => c && c.weekday !== 0) ?? row.find(Boolean)!
              return (
                <div key={r} className="grid grid-cols-[2rem_repeat(7,minmax(0,1fr))] border-t">
                  <span className="pt-2 text-center font-mono text-[10px] text-muted-foreground">{isoWeek(ym.y, ym.m, ref!.day)}</span>
                  {row.map((c, i) => {
                    if (!c) return <span key={i} className="min-h-20 border-l bg-muted/20" />
                    const evs = eventsOn(events, c.iso)
                    const red = c.weekday === 0 || (c.holiday && !c.cuti)
                    return (
                      <button
                        key={c.iso}
                        onClick={() => {
                          setSelected(c.iso)
                          setDraft(null)
                        }}
                        className={cn(
                          'flex min-h-20 flex-col items-stretch gap-0.5 border-l p-1.5 text-left align-top transition-colors hover:bg-muted/60 sm:min-h-24',
                          c.iso === selected && 'bg-muted ring-2 ring-inset ring-brand-2',
                          c.holiday && !c.cuti && 'bg-destructive/10',
                          c.cuti && 'bg-amber-500/10',
                        )}
                      >
                        <span className="flex items-start justify-between gap-1">
                          <span
                            className={cn(
                              'grid size-6 place-items-center rounded-full text-sm font-semibold tabular-nums',
                              red && 'text-destructive print-red',
                              c.cuti && 'text-amber-600 dark:text-amber-400',
                              c.iso === today && 'bg-brand-fill text-brand-ink',
                            )}
                          >
                            {c.day}
                          </span>
                          <span className="text-right font-mono text-[10px] leading-tight text-muted-foreground">
                            {c.hijri}
                            <br />
                            <span className="hidden sm:inline">{c.pasaran}</span>
                          </span>
                        </span>
                        {c.holiday && <span className={cn('line-clamp-2 text-[10px] leading-tight', c.cuti ? 'text-amber-700 dark:text-amber-300' : 'text-destructive')}>{holidayName(c.holiday, en)}</span>}
                        {evs.slice(0, 2).map((e) => (
                          <span key={e.id} className="truncate rounded bg-brand-2/15 px-1 text-[10px] leading-4 text-foreground">
                            {e.time && <span className="font-mono">{e.time} </span>}
                            {e.title}
                          </span>
                        ))}
                        {evs.length > 2 && <span className="text-[10px] text-muted-foreground">+{evs.length - 2}</span>}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
          {monthEvents.length > 0 && (
            <ul className="hidden space-y-0.5 text-xs print:block">
              {monthEvents.map(({ day, e }) => (
                <li key={day + e.id}>
                  <b>{+day.slice(8)}</b> {e.time} {e.title}
                </li>
              ))}
            </ul>
          )}
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>
              <span className="text-destructive">■</span> {t('Libur nasional & Minggu', 'Public holiday & Sunday')}
            </span>
            <span>
              <span className="text-amber-500">■</span> {t('Cuti bersama', 'Joint leave')}
            </span>
            <span>{t('Kanan atas: tanggal Hijriah dan pasaran Jawa · # = minggu ke-', 'Top right: Hijri day and Javanese pasaran · # = ISO week')}</span>
          </p>
        </div>

        <aside className="h-fit space-y-3 rounded-2xl border bg-card p-4">
          <div>
            <p className="font-semibold">{fullDate}</p>
            <p className="text-xs text-muted-foreground">
              {selHijri.day} {HIJRI_MONTHS[selHijri.month - 1][en ? 1 : 0]} {selHijri.year} H
              {sel?.pasaran && ` · ${t('pasaran', 'pasaran')} ${sel.pasaran}`}
            </p>
            {selHol && <p className={cn('mt-1 text-sm font-medium', selHol.cuti ? 'text-amber-600 dark:text-amber-400' : 'text-destructive')}>{holidayName(selHol.name, en)}{selHol.cuti && ` (${t('cuti bersama', 'joint leave')})`}</p>}
          </div>

          <ul className="space-y-2">
            {selEvents.map((e) => (
              <li key={e.id}>
                <button className="w-full rounded-lg border p-2 text-left text-sm hover:border-brand-2" onClick={() => setDraft(e)}>
                  <span className="font-medium">
                    {e.time && <span className="font-mono text-muted-foreground">{e.time} · </span>}
                    {e.title}
                  </span>
                  {e.yearly && <span className="ml-1 text-xs text-muted-foreground">↻ {t('tiap tahun', 'yearly')}</span>}
                  {e.note && <span className="mt-0.5 block whitespace-pre-line text-xs text-muted-foreground">{e.note}</span>}
                </button>
              </li>
            ))}
          </ul>

          {draft ? (
            <div className="space-y-2">
              <input className={input} autoFocus placeholder={t('Judul acara', 'Event title')} value={draft.title} maxLength={200} onChange={(e) => setDraft({ ...draft, title: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && void save()} />
              <div className="flex gap-2">
                <input type="date" className={input} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
                <input type="time" className={input} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
              </div>
              <textarea className={input} rows={2} placeholder={t('Catatan', 'Note')} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={draft.yearly} onChange={(e) => setDraft({ ...draft, yearly: e.target.checked })} />
                {t('Ulangi tiap tahun (ulang tahun, hari jadi)', 'Repeat every year (birthdays, anniversaries)')}
              </label>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => void save()} disabled={!draft.title.trim()}>
                  {t('Simpan', 'Save')}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>
                  {t('Batal', 'Cancel')}
                </Button>
                {draft.id && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="ml-auto"
                    aria-label={t('Hapus acara', 'Delete event')}
                    onClick={() => {
                      void store.remove(draft.id)
                      setDraft(null)
                    }}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <Button size="sm" className="w-full" onClick={() => setDraft(EMPTY(selected))}>
              <CalendarPlus /> {t('Tambah acara', 'Add event')}
            </Button>
          )}
          <p className="text-xs text-muted-foreground">{t('Acara tersimpan di perangkat ini; sinkron antar perangkat bisa diaktifkan di bawah.', 'Events are kept on this device; sync between devices can be turned on below.')}</p>
        </aside>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => sheet.current && printElement(sheet.current, 'landscape')}>
          <Printer /> {t('Cetak bulan ini', 'Print this month')}
        </Button>
        <a href={pageUrl('kalender-cetak', lang)} className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-sm hover:bg-muted">
          {t('Kalender siap cetak (PDF, logo)', 'Printable calendar (PDF, logo)')}
        </a>
        <Button variant="outline" size="sm" disabled={!events.length} onClick={() => downloadBlob(new Blob([toIcs(events)], { type: 'text/calendar' }), 'kalender.ics')}>
          <Download /> {t('Ekspor .ics', 'Export .ics')}
        </Button>
        <Button variant="outline" size="sm" onClick={() => file.current?.click()}>
          <Upload /> {t('Impor .ics', 'Import .ics')}
        </Button>
        <input ref={file} type="file" accept=".ics,text/calendar" className="hidden" onChange={(e) => void importIcs(e.target.files?.[0]).finally(() => (e.target.value = ''))} />
        {msg && <span className="self-center text-xs text-muted-foreground">{msg}</span>}
      </div>
      {loaded && (
        <BackupBar<CalEvent[]>
          tool={COL}
          hasData={events.length > 0}
          getData={() => events}
          onRestore={async (data) => {
            await store.remove(...events.map((e) => e.id))
            await store.putMany(data.map((e) => ({ id: e.id, v: e })))
          }}
        />
      )}
      <SyncPanel toolName={t('Kalender', 'Calendar')} />
    </div>
  )
}
