import { useEffect, useMemo, useRef, useState } from 'react'
import { AlarmClock, BellOff, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { askNotify, backgroundNote, notify, playTone, ringUntilStopped, TONES, unlockAudio, useNow, useWakeLock, type Tone } from '@/lib/alarm'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { allZones, cityOf, isDue, minutesUntil, stampOf, zoneOffset, type Alarm } from './alarms'

const KEY = 'jam:v1'
type Face = 'digital' | 'analog'

interface Saved {
  alarms: Alarm[]
  zones: string[]
  face: Face
  seconds: boolean
  h12: boolean
  dim: boolean
  tone: Tone
}

const DEFAULT: Saved = { alarms: [], zones: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Riyadh', 'Europe/London'], face: 'digital', seconds: true, h12: false, dim: false, tone: 'digital' }
const DAYS: [string, string][] = [['Min', 'Sun'], ['Sen', 'Mon'], ['Sel', 'Tue'], ['Rab', 'Wed'], ['Kam', 'Thu'], ['Jum', 'Fri'], ['Sab', 'Sat']]

function load(): Saved {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULT
  }
}

function AnalogFace({ d, seconds, className }: { d: Date; seconds: boolean; className?: string }) {
  const h = (d.getHours() % 12) + d.getMinutes() / 60
  const m = d.getMinutes() + d.getSeconds() / 60
  const s = d.getSeconds()
  const hand = (deg: number, len: number, w: number, cls: string) => (
    <line x1="100" y1="100" x2={100 + len * Math.sin((deg * Math.PI) / 180)} y2={100 - len * Math.cos((deg * Math.PI) / 180)} strokeWidth={w} strokeLinecap="round" className={cls} stroke="currentColor" />
  )
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="3" className="text-border" />
      {[...Array(60)].map((_, i) => {
        const a = (i * 6 * Math.PI) / 180
        const r1 = i % 5 ? 88 : 80
        return <line key={i} x1={100 + r1 * Math.sin(a)} y1={100 - r1 * Math.cos(a)} x2={100 + 92 * Math.sin(a)} y2={100 - 92 * Math.cos(a)} stroke="currentColor" strokeWidth={i % 5 ? 1 : 3} className="text-muted-foreground" />
      })}
      {hand(h * 30, 50, 6, 'text-foreground')}
      {hand(m * 6, 74, 4, 'text-foreground')}
      {seconds && hand(s * 6, 82, 1.5, 'text-brand-2')}
      <circle cx="100" cy="100" r="4" className="fill-brand-2" />
    </svg>
  )
}

export default function Jam() {
  const t = useT()
  const [cfg, setCfg] = useState<Saved>(load)
  const [draft, setDraft] = useState<Alarm | null>(null)
  const [ringing, setRinging] = useState<Alarm | null>(null)
  const [snoozeUntil, setSnoozeUntil] = useState<{ at: number; alarm: Alarm } | null>(null)
  const [zoneQuery, setZoneQuery] = useState('')
  const stop = useRef<(() => void) | null>(null)
  const stage = useStage({ landscape: false })
  const now = useNow(cfg.seconds || cfg.face === 'analog' ? 1000 : 1000)
  const d = new Date(now)
  const anyAlarm = cfg.alarms.some((a) => a.on) || !!snoozeUntil
  useWakeLock(stage.full || anyAlarm)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(cfg)), [cfg])
  useEffect(() => () => stop.current?.(), [])

  const set = <K extends keyof Saved>(k: K, v: Saved[K]) => setCfg((c) => ({ ...c, [k]: v }))

  // Check alarms every tick.
  useEffect(() => {
    const date = new Date(now)
    let due = cfg.alarms.find((a) => isDue(a, date))
    if (snoozeUntil && now >= snoozeUntil.at) {
      due = snoozeUntil.alarm
      setSnoozeUntil(null)
    }
    if (!due || ringing) return
    const stamp = stampOf(date)
    setCfg((c) => ({ ...c, alarms: c.alarms.map((a) => (a.id === due!.id ? { ...a, lastRang: stamp, on: a.days.length ? a.on : false } : a)) }))
    stop.current?.()
    stop.current = ringUntilStopped(cfg.tone, 0.8)
    setRinging(due)
    notify(due.label || t('Alarm', 'Alarm'), due.time)
  }, [now, cfg.alarms, cfg.tone, snoozeUntil, ringing, t])

  const dismiss = (snooze: boolean) => {
    stop.current?.()
    stop.current = null
    if (snooze && ringing) setSnoozeUntil({ at: Date.now() + 5 * 60_000, alarm: ringing })
    setRinging(null)
  }

  function saveAlarm() {
    if (!draft) return
    unlockAudio()
    void askNotify()
    const a = { ...draft, on: true, lastRang: undefined }
    setCfg((c) => ({ ...c, alarms: c.alarms.some((x) => x.id === a.id) ? c.alarms.map((x) => (x.id === a.id ? a : x)) : [...c.alarms, a].sort((x, y) => x.time.localeCompare(y.time)) }))
    setDraft(null)
  }

  const fmt = useMemo(() => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', second: cfg.seconds ? '2-digit' : undefined, hour12: cfg.h12 }), [cfg.seconds, cfg.h12])
  const dateText = d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const zones = useMemo(() => allZones(), [])
  const matches = zoneQuery.trim().length > 1 ? zones.filter((z) => z.toLowerCase().replace(/_/g, ' ').includes(zoneQuery.trim().toLowerCase())).slice(0, 8) : []
  const localOffset = -d.getTimezoneOffset()
  const until = (a: Alarm) => {
    const m = minutesUntil(a, d)
    const h = Math.floor(m / 60)
    return h ? t(`${h} j ${m % 60} m lagi`, `in ${h} h ${m % 60} m`) : t(`${m} m lagi`, `in ${m} m`)
  }

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={t('Jam', 'Clock')} className="space-y-3">
        {/* Inside the Stage: native full screen shows nothing outside it. */}
        {ringing && (
          <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center gap-6 bg-background/95 p-6 text-center">
            <AlarmClock className="size-16 animate-bounce text-brand-2" />
            <p className="font-mono text-6xl font-semibold">{ringing.time}</p>
            {ringing.label && <p className="text-xl">{ringing.label}</p>}
            <div className="flex gap-3">
              <Button size="lg" onClick={() => dismiss(false)}>
                <BellOff /> {t('Matikan', 'Stop')}
              </Button>
              <Button size="lg" variant="outline" onClick={() => dismiss(true)}>
                {t('Tunda 5 menit', 'Snooze 5 min')}
              </Button>
            </div>
          </div>
        )}
        <div className={cn('flex flex-col items-center justify-center gap-2 rounded-2xl py-6', stage.full && 'flex-1', cfg.dim && 'bg-black text-red-500/70 [&_.text-brand-2]:text-red-500/70 [&_.fill-brand-2]:fill-red-500/70')}>
          {cfg.face === 'digital' ? (
            <p className={cn('font-mono font-semibold leading-none tracking-tight tabular-nums', stage.full ? 'text-[min(20vw,45vh)]' : 'text-6xl sm:text-8xl')}>{fmt.format(d)}</p>
          ) : (
            <AnalogFace d={d} seconds={cfg.seconds} className={stage.full ? 'size-[min(85vw,75vh)]' : 'size-64'} />
          )}
          <p className={cn('text-muted-foreground', stage.full ? 'text-2xl' : 'text-base', cfg.dim && 'text-red-500/50')}>{dateText}</p>
          {snoozeUntil && <p className="text-sm text-muted-foreground">{t('Ditunda sampai', 'Snoozed until')} {new Date(snoozeUntil.at).toTimeString().slice(0, 5)}</p>}
        </div>
      </Stage>

      {!stage.full && (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented label={t('Tampilan', 'Face')} value={cfg.face} onChange={(v) => set('face', v)} options={[{ value: 'digital', label: t('Digital', 'Digital') }, { value: 'analog', label: t('Analog', 'Analog') }]} />
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={cfg.seconds} onChange={(e) => set('seconds', e.target.checked)} /> {t('Detik', 'Seconds')}
            </label>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={cfg.h12} onChange={(e) => set('h12', e.target.checked)} /> {t('12 jam', '12-hour')}
            </label>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={cfg.dim} onChange={(e) => set('dim', e.target.checked)} /> {t('Mode malam (redup)', 'Night mode (dim)')}
            </label>
            <StageButton onClick={stage.enter} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="space-y-3 rounded-2xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{t('Alarm', 'Alarms')}</h3>
                <Button size="sm" variant="outline" onClick={() => setDraft({ id: Math.random().toString(36).slice(2, 10), time: new Date(now + 3_600_000).toTimeString().slice(0, 5), label: '', days: [], on: true })}>
                  <Plus /> {t('Tambah', 'Add')}
                </Button>
              </div>
              {draft && (
                <div className="space-y-2 rounded-xl border p-3">
                  <div className="flex gap-2">
                    <input type="time" className="rounded-lg border bg-background px-3 py-2 font-mono text-lg" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
                    <input className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm" placeholder={t('Nama, mis. Sahur', 'Label, e.g. Wake up')} value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {DAYS.map((dn, i) => (
                      <button
                        key={i}
                        onClick={() => setDraft({ ...draft, days: draft.days.includes(i) ? draft.days.filter((x) => x !== i) : [...draft.days, i].sort() })}
                        className={cn('rounded-full border px-2.5 py-1 text-xs', draft.days.includes(i) ? 'border-brand-2 bg-brand-2/15' : 'text-muted-foreground')}
                      >
                        {t(...dn)}
                      </button>
                    ))}
                    <span className="self-center pl-1 text-xs text-muted-foreground">{draft.days.length ? '' : t('kosong = sekali saja', 'none = once')}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={saveAlarm}>
                      {t('Simpan', 'Save')}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>
                      {t('Batal', 'Cancel')}
                    </Button>
                  </div>
                </div>
              )}
              <ul className="space-y-2">
                {cfg.alarms.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 rounded-xl border p-3">
                    <button className="min-w-0 flex-1 text-left" onClick={() => setDraft(a)}>
                      <span className={cn('font-mono text-2xl font-semibold', !a.on && 'text-muted-foreground')}>{a.time}</span>
                      <span className="ml-2 text-sm">{a.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {a.days.length === 7 ? t('Setiap hari', 'Every day') : a.days.length ? a.days.map((i) => t(...DAYS[i])).join(' ') : t('Sekali', 'Once')}
                        {a.on && ` · ${until(a)}`}
                      </span>
                    </button>
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label={t('Aktif', 'On')}
                      className="size-5 accent-[var(--brand-2)]"
                      checked={a.on}
                      onChange={(e) => {
                        unlockAudio()
                        void askNotify()
                        setCfg((c) => ({ ...c, alarms: c.alarms.map((x) => (x.id === a.id ? { ...x, on: e.target.checked, lastRang: undefined } : x)) }))
                      }}
                    />
                    <Button size="icon" variant="ghost" aria-label={t('Hapus', 'Delete')} onClick={() => setCfg((c) => ({ ...c, alarms: c.alarms.filter((x) => x.id !== a.id) }))}>
                      <Trash2 />
                    </Button>
                  </li>
                ))}
                {!cfg.alarms.length && !draft && <li className="text-sm text-muted-foreground">{t('Belum ada alarm.', 'No alarms yet.')}</li>}
              </ul>
              <label className="flex items-center gap-2 text-sm">
                {t('Bunyi', 'Sound')}
                <select className="rounded-lg border bg-background px-2 py-1.5" value={cfg.tone} onChange={(e) => { set('tone', e.target.value as Tone); playTone(e.target.value as Tone) }}>
                  {TONES.map((x) => (
                    <option key={x.id} value={x.id}>
                      {t(...x.name)}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-xs text-muted-foreground">{backgroundNote()}</p>
            </section>

            <section className="space-y-3 rounded-2xl border bg-card p-4">
              <h3 className="font-semibold">{t('Jam dunia', 'World clock')}</h3>
              <ul className="divide-y">
                {cfg.zones.map((z) => {
                  const off = zoneOffset(z, d)
                  const diff = (off - localOffset) / 60
                  return (
                    <li key={z} className="flex items-center gap-3 py-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{cityOf(z)}</span>
                        <span className="text-xs text-muted-foreground">
                          {d.toLocaleDateString(locale(), { timeZone: z, weekday: 'short', day: 'numeric', month: 'short' })} · {diff === 0 ? t('sama', 'same') : `${diff > 0 ? '+' : ''}${diff} ${t('jam', 'h')}`}
                        </span>
                      </span>
                      <span className="font-mono text-2xl tabular-nums">{d.toLocaleTimeString(locale(), { timeZone: z, hour: '2-digit', minute: '2-digit', hour12: cfg.h12 })}</span>
                      <Button size="icon" variant="ghost" aria-label={t('Hapus kota', 'Remove city')} onClick={() => set('zones', cfg.zones.filter((x) => x !== z))}>
                        <X />
                      </Button>
                    </li>
                  )
                })}
              </ul>
              <div className="relative">
                <input className="w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder={t('Tambah kota: Tokyo, Dubai, New York…', 'Add a city: Tokyo, Dubai, New York…')} value={zoneQuery} onChange={(e) => setZoneQuery(e.target.value)} />
                {matches.length > 0 && (
                  <ul className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-lg border bg-popover shadow-lg">
                    {matches.map((z) => (
                      <li key={z}>
                        <button
                          className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-muted"
                          onClick={() => {
                            if (!cfg.zones.includes(z)) set('zones', [...cfg.zones, z])
                            setZoneQuery('')
                          }}
                        >
                          <span>{cityOf(z)}</span>
                          <span className="text-xs text-muted-foreground">{z}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
