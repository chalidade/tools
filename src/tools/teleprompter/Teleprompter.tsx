import { useCallback, useEffect, useRef, useState } from 'react'
import { FlipHorizontal2, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { advance, clampSpeed, PROMPTER_DEFAULTS, restoreSettings, scrollMinutes, SPEED_MAX, SPEED_MIN, SPEED_STEP, wordCount, type PrompterSettings } from './prompter'

const KEY = 'tools:teleprompter'
type Saved = PrompterSettings

const load = (): Saved => {
  try {
    return restoreSettings(JSON.parse(localStorage.getItem(KEY) ?? ''))
  } catch {
    /* storage blocked or empty */
  }
  return PROMPTER_DEFAULTS
}

export interface TeleprompterProps {
  /** Keep the script and settings in localStorage between visits (default true). */
  persist?: boolean
}

export default function Teleprompter({ persist = true }: TeleprompterProps = {}) {
  const t = useT()
  const stage = useStage({ landscape: false })
  const [s, setS] = useState(() => (persist ? load() : PROMPTER_DEFAULTS))
  const root = useRef<HTMLDivElement>(null)
  const [running, setRunning] = useState(false)
  const [count, setCount] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const pos = useRef(0)
  const speed = useRef(s.speed)
  speed.current = s.speed
  const wake = useRef<WakeLockSentinel | null>(null)
  const set = (p: Partial<Saved>) => setS((c) => ({ ...c, ...p }))

  useEffect(() => {
    if (!persist) return
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* storage blocked */
    }
  }, [persist, s])

  const rewind = useCallback(() => {
    pos.current = 0
    if (box.current) box.current.scrollTop = 0
  }, [])

  const start = useCallback(() => {
    if (!s.text.trim()) return
    rewind()
    setCount(3)
  }, [s.text, rewind])

  // 3-2-1 before the text starts moving.
  useEffect(() => {
    if (count <= 0) return
    const id = window.setTimeout(() => {
      if (count === 1) {
        setCount(0)
        setRunning(true)
      } else setCount(count - 1)
    }, 1000)
    return () => window.clearTimeout(id)
  }, [count])

  // Scrolling is driven by frame time, so speed is the same on 60 and 120 Hz screens.
  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const el = box.current
      const dt = (now - last) / 1000
      last = now
      if (el) {
        pos.current = advance(pos.current, speed.current, dt)
        el.scrollTop = pos.current
        // scrollTop snaps to whole pixels on some screens; stop when it cannot move any more.
        if (pos.current >= el.scrollHeight - el.clientHeight) {
          setRunning(false)
          return
        }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [running])

  useEffect(() => {
    if (!running && count === 0 && !stage.full) return
    let gone = false
    const ask = async () => {
      try {
        const w = await navigator.wakeLock?.request('screen')
        if (gone) void w?.release()
        else wake.current = w ?? null
      } catch {
        /* the screen may dim */
      }
    }
    void ask()
    const onVis = () => document.visibilityState === 'visible' && void ask()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      gone = true
      document.removeEventListener('visibilitychange', onVis)
      void wake.current?.release().catch(() => {})
      wake.current = null
    }
  }, [running, count, stage.full])

  // Keyboard: space starts/pauses, arrows change speed, R rewinds.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // composedPath: inside a Shadow DOM (the npm element) e.target is the host element, not the text box.
      const path = e.composedPath()
      // Embedded on someone else's page: only while focus is inside the prompter, so the page keeps Space and the arrows.
      if (root.current?.getRootNode() instanceof ShadowRoot && !path.includes(root.current)) return
      if ((path[0] as HTMLElement | undefined)?.closest?.('textarea, input, select')) return
      if (e.key === ' ') {
        e.preventDefault()
        if (running) setRunning(false)
        else if (pos.current > 0 && count === 0) setRunning(true)
        else start()
      } else if (e.key === 'ArrowUp') setS((c) => ({ ...c, speed: clampSpeed(c.speed + SPEED_STEP) }))
      else if (e.key === 'ArrowDown') setS((c) => ({ ...c, speed: clampSpeed(c.speed - SPEED_STEP) }))
      else if (e.key.toLowerCase() === 'r') {
        setRunning(false)
        rewind()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [running, count, start, rewind])

  const words = wordCount(s.text)
  const minutes = words ? scrollMinutes(box.current?.scrollHeight ?? 0, s.speed) : 0

  const screen = (
    <div className="relative min-h-0 flex-1">
      <div
        ref={box}
        onPointerDown={() => running && setRunning(false)}
        className={cn('overflow-y-scroll rounded-xl border bg-black text-white [scrollbar-width:none]', stage.full ? 'h-full' : 'h-[60vh]')}
        style={{ transform: s.mirror ? 'scaleX(-1)' : undefined }}
      >
        <div style={{ padding: `45vh ${s.margin}% 45vh`, fontSize: s.size, lineHeight: 1.35, whiteSpace: 'pre-wrap', textAlign: 'center' }}>
          {s.text || t('Tempel teks di bawah, lalu tekan Mulai.', 'Paste your text below, then press Start.')}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 bg-brand-fill/60" />
      {count > 0 && <div className="absolute inset-0 grid place-items-center text-9xl font-bold text-white/90">{count}</div>}
    </div>
  )

  const controls = (
    <div className="flex flex-wrap items-end gap-3">
      <Button
        onClick={() => {
          if (running) setRunning(false)
          else if (pos.current > 0 && count === 0) setRunning(true)
          else start()
        }}
        disabled={!s.text.trim()}
      >
        {running ? <Pause /> : <Play />} {running ? t('Jeda', 'Pause') : pos.current > 0 ? t('Lanjut', 'Resume') : t('Mulai', 'Start')}
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          setRunning(false)
          setCount(0)
          rewind()
        }}
      >
        <RotateCcw /> {t('Ulang', 'Rewind')}
      </Button>
      <Range label={t('Kecepatan', 'Speed')} value={s.speed} min={SPEED_MIN} max={SPEED_MAX} step={SPEED_STEP} onChange={(v) => set({ speed: v })} />
      <Range label={t('Ukuran huruf', 'Font size')} value={s.size} min={20} max={120} step={2} onChange={(v) => set({ size: v })} />
      <Range label={t('Margin', 'Margin')} value={s.margin} min={0} max={30} step={1} onChange={(v) => set({ margin: v })} />
      <Button variant={s.mirror ? 'default' : 'outline'} onClick={() => set({ mirror: !s.mirror })} aria-pressed={s.mirror}>
        <FlipHorizontal2 /> {t('Cermin', 'Mirror')}
      </Button>
    </div>
  )

  return (
    <div ref={root} tabIndex={-1} className="space-y-4 outline-none">
      <Stage stage={stage} title="Teleprompter" className="space-y-3">
        {screen}
        {controls}
      </Stage>
      {!stage.full && (
        <>
          <textarea
            value={s.text}
            onChange={(e) => set({ text: e.target.value })}
            rows={8}
            placeholder={t('Tempel atau ketik naskah di sini…', 'Paste or type your script here…')}
            className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-2"
          />
          <div className="flex flex-wrap items-center gap-3">
            <StageButton onClick={stage.enter} />
            <p className="text-xs text-muted-foreground">
              {words} {t('kata', 'words')}
              {minutes > 0 && ` · ± ${minutes} ${t('menit', 'min')}`} · {t('Spasi: mulai/jeda · ↑↓: kecepatan · R: ulang · ketuk layar: jeda', 'Space: start/pause · ↑↓: speed · R: rewind · tap screen: pause')}
            </p>
          </div>
        </>
      )}
    </div>
  )
}

function Range({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">
      <span className="block">
        {label}: {value}
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-32 accent-[var(--brand-2)]" />
    </label>
  )
}
