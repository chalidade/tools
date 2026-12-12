import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { askNotify, backgroundNote, fmtDuration, notify, playTone, TONES, unlockAudio, useNow, useWakeLock, type Tone } from '@/lib/alarm'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Phase = 'focus' | 'short' | 'long'

interface Settings {
  focus: number
  short: number
  long: number
  /** Focus sessions before a long break. */
  every: number
  autoStart: boolean
  tone: Tone
}

interface State {
  phase: Phase
  /** Focus sessions finished in this cycle. */
  done: number
  /** Running: Date.now() at the end; paused: null. */
  endsAt: number | null
  left: number
  task: string
  /** Finished focus sessions per day, YYYY-MM-DD → count. */
  log: Record<string, number>
}

const KEY = 'pomodoro:v1'
const DEFAULTS: Settings = { focus: 25, short: 5, long: 15, every: 4, autoStart: true, tone: 'chime' }
const today = () => new Date().toLocaleDateString('sv')

function load(): { settings: Settings; state: State } {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (s?.settings && s?.state) return { settings: { ...DEFAULTS, ...s.settings }, state: s.state }
  } catch {
    /* fresh */
  }
  return { settings: DEFAULTS, state: { phase: 'focus', done: 0, endsAt: null, left: DEFAULTS.focus * 60_000, task: '', log: {} } }
}

const lengthOf = (p: Phase, s: Settings) => (p === 'focus' ? s.focus : p === 'short' ? s.short : s.long) * 60_000

export default function Pomodoro() {
  const t = useT()
  const init = useRef(load())
  const [settings, setSettings] = useState<Settings>(init.current.settings)
  const [state, setState] = useState<State>(init.current.state)
  const stage = useStage({ landscape: false })
  const running = state.endsAt !== null
  const now = useNow(250, running)
  useWakeLock(running)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify({ settings, state })), [settings, state])

  const left = running ? state.endsAt! - now : state.left
  const total = lengthOf(state.phase, settings)

  // Move to the next phase when time is up (checked against the clock, so a background tab catches up).
  useEffect(() => {
    if (!running || left > 0) return
    const finishedFocus = state.phase === 'focus'
    const done = finishedFocus ? state.done + 1 : state.done
    const next: Phase = finishedFocus ? (done % settings.every === 0 ? 'long' : 'short') : 'focus'
    const len = lengthOf(next, settings)
    playTone(settings.tone, 0.7)
    navigator.vibrate?.([300, 150, 300])
    notify(
      finishedFocus ? t('Fokus selesai, waktunya istirahat', 'Focus done, time for a break') : t('Istirahat selesai, lanjut fokus', 'Break over, back to focus'),
      state.task,
    )
    setState((s) => ({
      ...s,
      phase: next,
      done: next === 'focus' && s.phase === 'long' ? 0 : done,
      endsAt: settings.autoStart ? Date.now() + len : null,
      left: len,
      log: finishedFocus ? { ...s.log, [today()]: (s.log[today()] ?? 0) + 1 } : s.log,
    }))
  }, [running, left, state.phase, state.done, state.task, settings, t])

  function toggle() {
    unlockAudio()
    void askNotify()
    setState((s) => (s.endsAt !== null ? { ...s, endsAt: null, left: Math.max(0, s.endsAt - Date.now()) } : { ...s, endsAt: Date.now() + (s.left > 0 ? s.left : lengthOf(s.phase, settings)) }))
  }
  const go = (phase: Phase) => setState((s) => ({ ...s, phase, endsAt: null, left: lengthOf(phase, settings) }))
  const skip = () => setState((s) => ({ ...s, endsAt: Date.now() }))
  const setNum = (k: 'focus' | 'short' | 'long' | 'every', v: string) => {
    const n = Math.max(1, Math.min(k === 'every' ? 12 : 180, Math.round(Number(v) || 1)))
    setSettings((s) => ({ ...s, [k]: n }))
    if (!running && k !== 'every' && k === state.phase) setState((s) => ({ ...s, left: n * 60_000 }))
  }

  const phaseName = { focus: t('Fokus', 'Focus'), short: t('Istirahat pendek', 'Short break'), long: t('Istirahat panjang', 'Long break') }
  const pct = total ? 1 - Math.max(0, left) / total : 0
  const R = 120
  const C = 2 * Math.PI * R
  const week = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const k = d.toLocaleDateString('sv')
    return { k, n: state.log[k] ?? 0, day: d.toLocaleDateString(locale(), { weekday: 'short' }) }
  })
  const max = Math.max(1, ...week.map((w) => w.n))

  return (
    <div className="space-y-5">
      <Stage stage={stage} title="Pomodoro" className="space-y-4">
        <div className={cn('flex flex-col items-center gap-5', stage.full && 'flex-1 justify-center')}>
          <div className="flex flex-wrap justify-center gap-1 rounded-xl border bg-muted/60 p-1">
            {(['focus', 'short', 'long'] as Phase[]).map((p) => (
              <button key={p} onClick={() => go(p)} className={cn('rounded-lg px-3 py-1.5 text-sm', state.phase === p ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground')}>
                {phaseName[p]}
              </button>
            ))}
          </div>
          <div className="relative grid place-items-center">
            <svg viewBox="0 0 280 280" className={cn(stage.full ? 'size-[min(80vw,65vh)]' : 'size-64 sm:size-72')} aria-hidden>
              <circle cx="140" cy="140" r={R} fill="none" stroke="currentColor" strokeWidth="10" className="text-muted" />
              <circle
                cx="140"
                cy="140"
                r={R}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - pct)}
                transform="rotate(-90 140 140)"
                className={cn('transition-[stroke-dashoffset] duration-300', state.phase === 'focus' ? 'text-brand-2' : 'text-sky-500')}
              />
            </svg>
            <div className="absolute text-center">
              <p className={cn('font-mono font-semibold tabular-nums', stage.full ? 'text-7xl' : 'text-5xl sm:text-6xl')}>{fmtDuration(Math.max(0, Math.ceil(left / 1000) * 1000))}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {phaseName[state.phase]} · {t('sesi', 'session')} {(state.done % settings.every) + (state.phase === 'focus' ? 1 : 0) || settings.every}/{settings.every}
              </p>
            </div>
          </div>
          {state.task && <p className="max-w-md text-center text-lg font-medium">{state.task}</p>}
          <div className="flex gap-2">
            <Button size="lg" className="min-w-32" onClick={toggle}>
              {running ? <Pause /> : <Play />} {running ? t('Jeda', 'Pause') : t('Mulai', 'Start')}
            </Button>
            <Button size="lg" variant="outline" aria-label={t('Lewati', 'Skip')} onClick={skip} disabled={!running}>
              <SkipForward />
            </Button>
            <Button size="lg" variant="ghost" aria-label={t('Ulang', 'Reset')} onClick={() => go(state.phase)}>
              <RotateCcw />
            </Button>
          </div>
        </div>
      </Stage>

      {!stage.full && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <StageButton onClick={stage.enter} />
            <input
              className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm"
              placeholder={t('Sedang mengerjakan apa?', 'What are you working on?')}
              value={state.task}
              maxLength={120}
              onChange={(e) => setState((s) => ({ ...s, task: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <p className="text-sm font-semibold">{t('Pengaturan', 'Settings')}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ['focus', t('Fokus (mnt)', 'Focus (min)')],
                    ['short', t('Pendek (mnt)', 'Short (min)')],
                    ['long', t('Panjang (mnt)', 'Long (min)')],
                    ['every', t('Panjang tiap', 'Long every')],
                  ] as const
                ).map(([k, name]) => (
                  <label key={k} className="space-y-1 text-xs text-muted-foreground">
                    {name}
                    <input type="number" min={1} className="block w-full rounded-lg border bg-background px-2 py-1.5 text-sm text-foreground" value={settings[k]} onChange={(e) => setNum(k, e.target.value)} />
                  </label>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={settings.autoStart} onChange={(e) => setSettings((s) => ({ ...s, autoStart: e.target.checked }))} />
                {t('Mulai sesi berikutnya otomatis', 'Start the next session automatically')}
              </label>
              <label className="flex items-center gap-2 text-sm">
                {t('Bunyi', 'Sound')}
                <select className="rounded-lg border bg-background px-2 py-1.5" value={settings.tone} onChange={(e) => { setSettings((s) => ({ ...s, tone: e.target.value as Tone })); playTone(e.target.value as Tone) }}>
                  {TONES.map((x) => (
                    <option key={x.id} value={x.id}>
                      {t(...x.name)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <p className="text-sm font-semibold">
                {t('Sesi fokus 7 hari terakhir', 'Focus sessions, last 7 days')} · {t('hari ini', 'today')} {state.log[today()] ?? 0}
              </p>
              <div className="flex h-28 items-end gap-2">
                {week.map((w) => (
                  <div key={w.k} className="flex flex-1 flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-muted-foreground">{w.n || ''}</span>
                    <div className="w-full rounded-t bg-brand-fill" style={{ height: `${(w.n / max) * 72}px`, minHeight: w.n ? 4 : 1 }} />
                    <span className="text-[10px] text-muted-foreground">{w.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{backgroundNote()}</p>
        </>
      )}
    </div>
  )
}
