import { useEffect, useRef, useState } from 'react'
import { Bell, Flag, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { askNotify, backgroundNote, fmtDuration, notify, ringUntilStopped, TONES, unlockAudio, useNow, useWakeLock, type Tone } from '@/lib/alarm'
import { useRoute } from '@/lib/route'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { addTime, elapsed, lapWatch, newCountdown, NEW_WATCH, parseDuration, pauseCountdown, pauseWatch, remaining, resetCountdown, runCountdown, splits, startWatch, type Countdown, type Watch } from './timers'

const KEY = 'stopwatch:state'
const PRESETS = [1, 3, 5, 10, 15, 30, 60]

interface Saved {
  watch: Watch
  timers: Countdown[]
  tone: Tone
}

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (s?.watch && Array.isArray(s.timers)) return { ...s, tone: s.tone ?? 'digital' }
  } catch {
    /* fresh start */
  }
  return { watch: NEW_WATCH, timers: [], tone: 'digital' }
}

export default function Stopwatch() {
  const t = useT()
  const { slug } = useRoute()
  const [mode, setMode] = useState<'stopwatch' | 'timer'>(slug === 'timer' ? 'timer' : 'stopwatch')
  const [state, setState] = useState<Saved>(load)
  const [input, setInput] = useState('5:00')
  const [label, setLabel] = useState('')
  const [ringing, setRinging] = useState<string | null>(null)
  const stop = useRef<(() => void) | null>(null)
  const stage = useStage({ landscape: false })

  const watchRunning = state.watch.startedAt !== null
  const timerRunning = state.timers.some((c) => c.endsAt !== null)
  const now = useNow(watchRunning && mode === 'stopwatch' ? 31 : 250, watchRunning || timerRunning)
  useWakeLock(watchRunning || timerRunning)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])
  useEffect(() => () => stop.current?.(), [])

  // Ring each countdown once when it reaches zero.
  useEffect(() => {
    const due = state.timers.find((c) => c.endsAt !== null && !c.rang && c.endsAt <= now)
    if (!due) return
    setState((s) => ({ ...s, timers: s.timers.map((c) => (c.id === due.id ? { ...c, rang: true, endsAt: null, left: 0 } : c)) }))
    stop.current?.()
    stop.current = ringUntilStopped(state.tone)
    setRinging(due.label || t('Timer', 'Timer'))
    notify(t('Waktu habis', "Time's up"), due.label || fmtDuration(due.total))
  }, [now, state.timers, state.tone, t])

  const setWatch = (f: (w: Watch, now: number) => Watch) => setState((s) => ({ ...s, watch: f(s.watch, Date.now()) }))
  const setTimer = (id: string, f: (c: Countdown) => Countdown) => setState((s) => ({ ...s, timers: s.timers.map((c) => (c.id === id ? f(c) : c)) }))

  function addTimer(ms: number, name = label) {
    if (!ms || ms <= 0) return
    unlockAudio()
    void askNotify()
    setState((s) => ({ ...s, timers: [...s.timers, runCountdown(newCountdown(ms, name.trim()), Date.now())] }))
    setLabel('')
  }

  const dismiss = () => {
    stop.current?.()
    stop.current = null
    setRinging(null)
  }

  const el = elapsed(state.watch, now)
  const { s: lapSplits, best, worst } = splits(state.watch.laps)
  const lapsText = state.watch.laps.map((l, i) => `${i + 1}. ${fmtDuration(lapSplits[i], true)}  (${fmtDuration(l, true)})`).join('\n')
  const big = stage.full ? 'text-[min(22vw,40vh)]' : 'text-6xl sm:text-8xl'

  const ringer = ringing && (
    <button onClick={dismiss} className="flex w-full animate-pulse items-center justify-center gap-3 rounded-2xl bg-brand-fill p-5 text-lg font-semibold text-brand-ink">
      <Bell /> {ringing}: {t('waktu habis! Ketuk untuk berhenti', "time's up! Tap to stop")}
    </button>
  )

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Mode', 'Mode')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'stopwatch', label: t('Stopwatch', 'Stopwatch') },
          { value: 'timer', label: t('Timer', 'Timer') },
        ]}
      />

      {!stage.full && ringer}

      {mode === 'stopwatch' && (
        <>
          <Stage stage={stage} title={t('Stopwatch', 'Stopwatch')} className="space-y-4">
            {stage.full && ringer}
            <div className={cn('flex flex-col items-center justify-center gap-6', stage.full && 'flex-1')}>
              <p className={cn('font-mono font-semibold tabular-nums leading-none tracking-tight', big)}>{fmtDuration(el, true)}</p>
              <div className="flex gap-3">
                <Button
                  size="lg"
                  className="min-w-32"
                  onClick={() => setWatch(watchRunning ? pauseWatch : startWatch)}
                >
                  {watchRunning ? <Pause /> : <Play />} {watchRunning ? t('Jeda', 'Pause') : el ? t('Lanjut', 'Resume') : t('Mulai', 'Start')}
                </Button>
                {watchRunning ? (
                  <Button size="lg" variant="outline" onClick={() => setWatch(lapWatch)}>
                    <Flag /> {t('Lap', 'Lap')}
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" disabled={!el} onClick={() => setWatch(() => NEW_WATCH)}>
                    <RotateCcw /> {t('Ulang', 'Reset')}
                  </Button>
                )}
              </div>
              {stage.full && state.watch.laps.length > 0 && (
                <p className="font-mono text-lg text-muted-foreground">
                  {t('Lap', 'Lap')} {state.watch.laps.length}: {fmtDuration(lapSplits[lapSplits.length - 1], true)}
                </p>
              )}
            </div>
          </Stage>
          {!stage.full && <StageButton onClick={stage.enter} />}
          {state.watch.laps.length > 0 && (
            <div className="space-y-2">
              <ol className="divide-y rounded-xl border font-mono text-sm">
                {[...state.watch.laps].reverse().map((l, ri) => {
                  const i = state.watch.laps.length - 1 - ri
                  return (
                    <li key={i} className={cn('flex justify-between px-3 py-2 tabular-nums', i === best && 'text-emerald-600 dark:text-emerald-400', i === worst && 'text-destructive')}>
                      <span>
                        {t('Lap', 'Lap')} {i + 1}
                      </span>
                      <span>{fmtDuration(lapSplits[i], true)}</span>
                      <span className="text-muted-foreground">{fmtDuration(l, true)}</span>
                    </li>
                  )
                })}
              </ol>
              <CopyButton text={lapsText} variant="outline" label={t('Salin lap', 'Copy laps')} />
            </div>
          )}
        </>
      )}

      {mode === 'timer' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((m) => (
              <Button key={m} variant="outline" size="sm" onClick={() => addTimer(m * 60_000, label || `${m} ${t('menit', 'min')}`)}>
                {m < 60 ? `${m} ${t('mnt', 'min')}` : t('1 jam', '1 hr')}
              </Button>
            ))}
          </div>
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const ms = parseDuration(input)
              if (ms) addTimer(ms)
            }}
          >
            <label className="space-y-1 text-xs text-muted-foreground">
              {t('Durasi (mnt:dtk atau j:mnt:dtk)', 'Length (m:ss or h:mm:ss)')}
              <input className="block w-36 rounded-lg border bg-background px-3 py-2 font-mono text-base text-foreground" value={input} onChange={(e) => setInput(e.target.value)} inputMode="numeric" />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              {t('Nama (opsional)', 'Name (optional)')}
              <input className="block w-44 rounded-lg border bg-background px-3 py-2 text-base text-foreground" value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('mis. Rebus telur', 'e.g. Boil eggs')} />
            </label>
            <Button type="submit" disabled={!parseDuration(input)}>
              <Plus /> {t('Mulai timer', 'Start timer')}
            </Button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {state.timers.map((c) => {
              const left = remaining(c, now)
              const running = c.endsAt !== null
              const pct = c.total ? Math.max(0, Math.min(1, left / c.total)) : 0
              return (
                <div key={c.id} className={cn('space-y-3 rounded-2xl border bg-card p-4', c.rang && 'border-brand-2')}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{c.label || fmtDuration(c.total)}</p>
                    <Button size="icon" variant="ghost" aria-label={t('Hapus timer', 'Remove timer')} onClick={() => setState((s) => ({ ...s, timers: s.timers.filter((x) => x.id !== c.id) }))}>
                      <Trash2 />
                    </Button>
                  </div>
                  <p className={cn('text-center font-mono text-5xl font-semibold tabular-nums', c.rang && 'text-brand-2')}>{fmtDuration(Math.max(0, Math.ceil(left / 1000) * 1000))}</p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-brand-fill transition-[width] duration-200" style={{ width: `${pct * 100}%` }} />
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button size="sm" onClick={() => setTimer(c.id, (x) => (running ? pauseCountdown(x, Date.now()) : runCountdown(x, Date.now())))}>
                      {running ? <Pause /> : <Play />} {running ? t('Jeda', 'Pause') : c.rang ? t('Ulangi', 'Again') : t('Lanjut', 'Resume')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setTimer(c.id, (x) => addTime(x, 60_000))}>
                      +1 {t('mnt', 'min')}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setTimer(c.id, resetCountdown)}>
                      <RotateCcw /> {t('Ulang', 'Reset')}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          <label className="flex items-center gap-2 text-sm">
            {t('Bunyi', 'Sound')}
            <select className="rounded-lg border bg-background px-2 py-1.5" value={state.tone} onChange={(e) => setState((s) => ({ ...s, tone: e.target.value as Tone }))}>
              {TONES.map((x) => (
                <option key={x.id} value={x.id}>
                  {t(...x.name)}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">{backgroundNote()}</p>
        </div>
      )}
    </div>
  )
}
