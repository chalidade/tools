import { useEffect, useRef, useState } from 'react'
import { Minus, Pause, Play, Plus, RotateCcw, Trophy, UserPlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const KEY = 'tools:papan-skor'
const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6']

interface Team {
  name: string
  color: string
  score: number
  sets: number
}
interface Saved {
  teams: Team[]
  /** Timer length in seconds; 0 = stopwatch. */
  limit: number
  /** Seconds on the clock when last stopped. */
  elapsed: number
  round: number
}

const fresh = (): Saved => ({
  teams: [
    { name: 'Tim A', color: COLORS[0], score: 0, sets: 0 },
    { name: 'Tim B', color: COLORS[1], score: 0, sets: 0 },
  ],
  limit: 0,
  elapsed: 0,
  round: 1,
})

const load = (): Saved => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && Array.isArray(s.teams) && s.teams.length) return { ...fresh(), ...s }
  } catch {
    /* storage blocked or empty */
  }
  return fresh()
}

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function PapanSkor() {
  const t = useT()
  const stage = useStage()
  const [init] = useState(load)
  const [teams, setTeams] = useState(init.teams)
  const [limit, setLimit] = useState(init.limit)
  const [round, setRound] = useState(init.round)
  const [elapsed, setElapsed] = useState(init.elapsed)
  const [running, setRunning] = useState(false)
  const origin = useRef(0) // performance.now() at start, minus elapsed ms
  const wake = useRef<WakeLockSentinel | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ teams, limit, elapsed, round } satisfies Saved))
    } catch {
      /* storage blocked */
    }
  }, [teams, limit, elapsed, round])

  // Time comes from the clock, not from counting ticks, so a throttled tab stays right.
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const e = (performance.now() - origin.current) / 1000
      if (limit > 0 && e >= limit) {
        setElapsed(limit)
        setRunning(false)
        navigator.vibrate?.([300, 100, 300])
      } else setElapsed(e)
    }, 200)
    return () => window.clearInterval(id)
  }, [running, limit])

  // Keep the screen on while the board is full screen or the clock runs.
  useEffect(() => {
    if (!stage.full && !running) return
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
  }, [stage.full, running])

  const toggle = () => {
    if (running) setRunning(false)
    else {
      const from = limit > 0 && elapsed >= limit ? 0 : elapsed
      origin.current = performance.now() - from * 1000
      setElapsed(from)
      setRunning(true)
    }
  }
  const resetClock = () => {
    setRunning(false)
    setElapsed(0)
  }

  const patch = (i: number, p: Partial<Team>) => setTeams((c) => c.map((x, j) => (j === i ? { ...x, ...p } : x)))
  const add = (i: number, d: number) => patch(i, { score: Math.max(0, teams[i].score + d) })
  const winSet = (i: number) => {
    setTeams((c) => c.map((x, j) => ({ ...x, score: 0, sets: j === i ? x.sets + 1 : x.sets })))
    setRound((r) => r + 1)
  }
  const newGame = () => {
    setTeams((c) => c.map((x) => ({ ...x, score: 0, sets: 0 })))
    setRound(1)
    resetClock()
  }

  const shown = limit > 0 ? Math.max(0, limit - elapsed) : elapsed
  const lead = Math.max(...teams.map((x) => x.score))

  return (
    <div className="space-y-4">
      <Stage stage={stage} title={t('Papan Skor', 'Scoreboard')} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <p className={cn('font-mono tabular-nums', stage.full ? 'text-5xl' : 'text-3xl', limit > 0 && shown <= 10 && running && 'text-destructive')}>
              {clock(shown)}
            </p>
            <Button size="icon" variant="outline" onClick={toggle} aria-label={running ? t('Jeda', 'Pause') : t('Mulai', 'Start')}>
              {running ? <Pause /> : <Play />}
            </Button>
            <Button size="icon" variant="outline" onClick={resetClock} aria-label={t('Atur ulang waktu', 'Reset clock')}>
              <RotateCcw />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('Babak/set', 'Round/set')} {round}
          </p>
        </div>

        <div className={cn('grid gap-3', stage.full ? 'min-h-0 flex-1' : '', teams.length > 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2')} style={stage.full ? { gridTemplateColumns: `repeat(${Math.min(teams.length, 3)}, minmax(0, 1fr))` } : undefined}>
          {teams.map((tm, i) => (
            <Card key={i} team={tm} full={stage.full} leading={tm.score === lead && lead > 0} onAdd={(d) => add(i, d)} onWinSet={() => winSet(i)} onName={(name) => patch(i, { name })} onColor={(color) => patch(i, { color })} onRemove={teams.length > 2 && !stage.full ? () => setTeams((c) => c.filter((_, j) => j !== i)) : undefined} />
          ))}
        </div>

        {stage.full && <p className="text-center text-xs text-muted-foreground">{t('Ketuk kartu: +1 · geser ke bawah: −1', 'Tap a card: +1 · swipe down: −1')}</p>}
      </Stage>

      {!stage.full && (
        <div className="flex flex-wrap items-center gap-2">
          <StageButton onClick={stage.enter} />
          {teams.length < 6 && (
            <Button variant="outline" onClick={() => setTeams((c) => [...c, { name: `Tim ${String.fromCharCode(65 + c.length)}`, color: COLORS[c.length % COLORS.length], score: 0, sets: 0 }])}>
              <UserPlus /> {t('Tambah tim', 'Add team')}
            </Button>
          )}
          <label className="flex items-center gap-2 text-sm">
            {t('Pengatur waktu', 'Timer')}
            <select
              value={limit}
              disabled={running}
              onChange={(e) => {
                setLimit(Number(e.target.value))
                setElapsed(0)
              }}
              className="rounded-lg border bg-background px-2 py-1.5 text-sm"
            >
              <option value={0}>{t('Stopwatch (naik)', 'Stopwatch (up)')}</option>
              {[1, 5, 10, 15, 20, 30, 45].map((m) => (
                <option key={m} value={m * 60}>
                  {t('Hitung mundur', 'Countdown')} {m} {t('menit', 'min')}
                </option>
              ))}
            </select>
          </label>
          <Button variant="ghost" onClick={newGame}>
            {t('Pertandingan baru', 'New game')}
          </Button>
        </div>
      )}
    </div>
  )
}

function Card({
  team,
  full,
  leading,
  onAdd,
  onWinSet,
  onName,
  onColor,
  onRemove,
}: {
  team: Team
  full: boolean
  leading: boolean
  onAdd: (d: number) => void
  onWinSet: () => void
  onName: (n: string) => void
  onColor: (c: string) => void
  onRemove?: () => void
}) {
  const t = useT()
  const down = useRef<{ x: number; y: number } | null>(null)
  return (
    <div className={cn('flex flex-col rounded-2xl border-2 bg-card p-3', full && 'min-h-0')} style={{ borderColor: team.color }}>
      <div className="mb-2 flex items-center gap-2">
        <input type="color" value={team.color} onChange={(e) => onColor(e.target.value)} aria-label={t('Warna tim', 'Team colour')} className="size-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0" />
        <input value={team.name} onChange={(e) => onName(e.target.value)} aria-label={t('Nama tim', 'Team name')} className="min-w-0 flex-1 bg-transparent text-lg font-medium outline-none" />
        {leading && <Trophy className="size-4 shrink-0" style={{ color: team.color }} />}
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label={t('Hapus tim', 'Remove team')} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        )}
      </div>
      <div
        role="button"
        tabIndex={0}
        aria-label={`${team.name}: ${team.score}`}
        onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const s = down.current
          down.current = null
          if (!s) return
          const dy = e.clientY - s.y
          if (dy > 40 && Math.abs(e.clientX - s.x) < 60) onAdd(-1)
          else if (Math.abs(dy) < 15 && Math.abs(e.clientX - s.x) < 15) onAdd(1)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === '+' || e.key === 'Enter') onAdd(1)
          if (e.key === 'ArrowDown' || e.key === '-') onAdd(-1)
        }}
        className={cn('grid flex-1 touch-none select-none place-items-center rounded-xl font-mono font-bold tabular-nums', full ? 'text-[min(30vw,40vh)] leading-none' : 'py-6 text-8xl')}
        style={{ color: team.color }}
      >
        {team.score}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-sm">
        <div className="flex gap-1">
          <Button size="icon" variant="outline" onClick={() => onAdd(-1)} aria-label="−1">
            <Minus />
          </Button>
          <Button size="icon" variant="outline" onClick={() => onAdd(1)} aria-label="+1">
            <Plus />
          </Button>
        </div>
        <Button size="sm" variant="outline" onClick={onWinSet}>
          {t('Menang set', 'Win set')}: {team.sets}
        </Button>
      </div>
    </div>
  )
}
