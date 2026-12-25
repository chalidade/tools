import { useCallback, useEffect, useRef, useState } from 'react'
import { Flag, Pickaxe, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { Back, Face } from '../kartu-remi/CardFace'
import { autoFound, draw, move, newGame, won, type Solitaire, type Spot } from './solitaire'
import { LEVELS, flagsLeft, isWon, neighbours, newBoard, reveal, toggleFlag, type Board } from './mines'
import { newSnake, step, type Dir, type Snake } from './snake'

type Game = 'sol' | 'mines' | 'snake'
type Best = { sol: number; mines: Record<string, number>; snake: number }

// A short beep from the Web Audio API; no sound files.
let actx: AudioContext | null = null
function beep(on: boolean, freq: number, ms = 80) {
  if (!on) return
  try {
    actx ??= new AudioContext()
    const o = actx.createOscillator()
    const g = actx.createGain()
    o.frequency.value = freq
    g.gain.value = 0.05
    o.connect(g).connect(actx.destination)
    o.start()
    o.stop(actx.currentTime + ms / 1000)
  } catch { /* no audio */ }
}

export default function GameKlasik() {
  const t = useT()
  const [game, setGame] = useState<Game>('sol')
  const [sound, setSound] = useState(true)
  const [best, setBest] = useSaved<Best>('game-klasik:best', () => ({ sol: 0, mines: {}, snake: 0 }))
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Permainan', 'Game')} value={game} onChange={setGame} options={[{ value: 'sol', label: 'Solitaire' }, { value: 'mines', label: t('Ranjau', 'Minesweeper') }, { value: 'snake', label: t('Ular', 'Snake') }]} />
        <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={sound} aria-label={t('Suara', 'Sound')} className="rounded-lg border p-2">{sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}</button>
      </div>
      {game === 'sol' && <Sol sound={sound} best={best.sol} onBest={(v) => setBest((b) => ({ ...b, sol: v }))} />}
      {game === 'mines' && <Mines sound={sound} best={best.mines} onBest={(k, v) => setBest((b) => ({ ...b, mines: { ...b.mines, [k]: v } }))} />}
      {game === 'snake' && <SnakeGame sound={sound} best={best.snake} onBest={(v) => setBest((b) => ({ ...b, snake: v }))} />}
      <p className="text-xs text-muted-foreground">{t('Kartu, papan, dan suara digambar sendiri di perangkat. Rekor tersimpan di perangkat ini saja.', 'Cards, boards and sounds are made on this device. Records stay on this device only.')}</p>
    </div>
  )
}

const btn = 'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40'

/* ---------------- Solitaire ---------------- */
function Sol({ sound, best, onBest }: { sound: boolean; best: number; onBest: (v: number) => void }) {
  const t = useT()
  const [s, setS] = useState<Solitaire>(() => newGame(randomInt))
  const [hist, setHist] = useState<Solitaire[]>([])
  const [sel, setSel] = useState<Spot | null>(null)
  const [moves, setMoves] = useState(0)
  const done = won(s)
  const same = (a: Spot | null, b: Spot) => !!a && a.k === b.k && (a.k !== 'tab' || (b.k === 'tab' && a.col === b.col && a.idx === b.idx)) && (a.k !== 'found' || (b.k === 'found' && a.i === b.i))

  function apply(n: Solitaire | null, freq = 520) {
    if (!n) { beep(sound, 140, 120); return false }
    setHist((h) => [...h.slice(-99), s])
    setS(n)
    setMoves((m) => m + 1)
    setSel(null)
    beep(sound, freq)
    if (won(n)) onBest(best ? Math.min(best, moves + 1) : moves + 1)
    return true
  }
  // Tap a destination with a card selected: move, or (if illegal) drop the selection.
  function pick(to: Spot) {
    if (!sel) return false
    const ok = apply(move(s, sel, to))
    if (!ok) setSel(null)
    return ok
  }
  // Tap a card: if one is already selected try to move onto it, else select it.
  function clickSource(sp: Spot) {
    if (sel) {
      if (!pick(sp)) setSel(sp)
    } else setSel(sp)
  }
  const reset = () => { setS(newGame(randomInt)); setHist([]); setSel(null); setMoves(0) }
  const ring = (sp: Spot) => (same(sel, sp) ? 'ring-2 ring-brand-2' : '')
  const slot = 'h-20 w-14 sm:h-24 sm:w-16'
  const Small = ({ c }: { c: Parameters<typeof Face>[0]['c'] }) => <div className="origin-top-left scale-100"><Face c={c} small /></div>

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={reset}><RotateCcw className="size-4" />{t('Main baru', 'New game')}</button>
        <button type="button" className={btn} disabled={!hist.length} onClick={() => { setS(hist[hist.length - 1]); setHist((h) => h.slice(0, -1)); setSel(null) }}><Undo2 className="size-4" />{t('Batalkan', 'Undo')}</button>
        <span className="text-sm text-muted-foreground">{t('Langkah', 'Moves')}: {moves}{best ? ` · ${t('rekor', 'best')} ${best}` : ''}</span>
      </div>
      {done && <p role="status" className="rounded-xl border bg-brand-fill p-3 font-medium text-brand-ink">{t(`Menang dalam ${moves} langkah!`, `You won in ${moves} moves!`)}</p>}
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <button type="button" onClick={() => apply(draw(s), 400)} aria-label={t('Ambil kartu', 'Draw')} className={`${slot} rounded-lg`}>
            {s.stock.length ? <Back small /> : <div className={`${slot} grid place-items-center rounded-lg border border-dashed`}><RotateCcw className="size-4 text-muted-foreground" /></div>}
          </button>
          <div
            onClick={() => s.waste.length && clickSource({ k: 'waste' })}
            onDoubleClick={() => s.waste.length && apply(autoFound(s, { k: 'waste' }), 700)}
            className={`${slot} cursor-pointer rounded-lg ${ring({ k: 'waste' })}`}
          >
            {s.waste.length ? <Small c={s.waste[s.waste.length - 1]} /> : <div className={`${slot} rounded-lg border border-dashed`} />}
          </div>
        </div>
        <div className="flex gap-2">
          {s.found.map((f, i) => (
            <div key={i} onClick={() => (sel ? pick({ k: 'found', i }) : f.length && clickSource({ k: 'found', i }))} className={`${slot} cursor-pointer rounded-lg ${ring({ k: 'found', i })}`}>
              {f.length ? <Small c={f[f.length - 1]} /> : <div className={`${slot} grid place-items-center rounded-lg border border-dashed text-muted-foreground`}>{'♠♥♦♣'[i]}</div>}
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {s.tab.map((pile, col) => (
          <div key={col} className="relative min-h-24" onClick={() => !pile.length && pick({ k: 'tab', col, idx: 0 })}>
            {!pile.length && <div className={`${slot} rounded-lg border border-dashed`} />}
            {pile.map((x, idx) => {
              const sp: Spot = { k: 'tab', col, idx }
              const inSel = sel?.k === 'tab' && sel.col === col && idx >= sel.idx
              return (
                <div
                  key={idx}
                  style={{ marginTop: idx ? -(80 - (pile[idx - 1].up ? 36 : 18)) : 0, position: 'relative' }}
                  className={`${inSel ? 'ring-2 ring-brand-2 rounded-lg' : ''} w-fit`}
                  onClick={(e) => { e.stopPropagation(); if (x.up) clickSource(sp) }}
                  onDoubleClick={(e) => { e.stopPropagation(); if (x.up && idx === pile.length - 1) apply(autoFound(s, sp), 700) }}
                >
                  {x.up ? <Face c={x.c} small /> : <Back small />}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t('Ketuk kartu lalu ketuk tujuannya. Ketuk dua kali untuk mengirim ke tumpukan atas. Ambil satu kartu per tarikan.', 'Tap a card, then its destination. Double-tap sends it to the foundations. One card per draw.')}</p>
    </div>
  )
}

/* ---------------- Minesweeper ---------------- */
function Mines({ sound, best, onBest }: { sound: boolean; best: Record<string, number>; onBest: (k: string, v: number) => void }) {
  const t = useT()
  const [level, setLevel] = useState<keyof typeof LEVELS>('easy')
  const [custom, setCustom] = useState(10)
  const L = level === 'easy' ? LEVELS.easy : level === 'medium' ? LEVELS.medium : LEVELS.hard
  const mineCount = Math.min(custom, L.w * L.h - 10)
  const [b, setB] = useState<Board>(() => newBoard(LEVELS.easy.w, LEVELS.easy.h, LEVELS.easy.mines))
  const [flagMode, setFlagMode] = useState(false)
  const [secs, setSecs] = useState(0)
  const [running, setRunning] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const press = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const longPressed = useRef(false)
  const won = isWon(b)

  const start = useCallback((lv: keyof typeof LEVELS, n: number) => {
    const l = LEVELS[lv]
    setB(newBoard(l.w, l.h, Math.min(n, l.w * l.h - 10)))
    setSecs(0)
    setRunning(false)
  }, [])
  useEffect(() => {
    clearInterval(timer.current)
    if (running) timer.current = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(timer.current)
  }, [running])
  useEffect(() => {
    if (won || b.lost) {
      setRunning(false)
      if (won) {
        const k = `${level}:${b.mines}`
        if (!best[k] || secs < best[k]) onBest(k, secs)
        beep(sound, 880, 250)
      } else beep(sound, 110, 400)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won, b.lost])

  function tap(i: number) {
    if (b.lost || won) return
    const c = b.cells[i]
    if (flagMode && !c.open) { setB(toggleFlag(b, i)); beep(sound, 300, 50); return }
    if (c.open) {
      // chord: open the rest if the flags around it match the number
      const ns = neighbours(b, i)
      if (c.n > 0 && ns.filter((j) => b.cells[j].flag).length === c.n) {
        let nb = b
        for (const j of ns) if (!nb.cells[j].flag) nb = reveal(nb, j, randomInt)
        setB(nb)
      }
      return
    }
    if (!running && !b.placed) setRunning(true)
    setB(reveal(b, i, randomInt))
    beep(sound, 600, 40)
  }
  const COLORS = ['', 'text-blue-500', 'text-green-600', 'text-red-500', 'text-indigo-500', 'text-amber-700', 'text-teal-500', 'text-foreground', 'text-muted-foreground']
  const key = `${level}:${b.mines}`

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Ukuran', 'Size')} value={level} onChange={(v) => { setLevel(v); const m = LEVELS[v].mines; setCustom(m); start(v, m) }} options={[{ value: 'easy', label: '9×9' }, { value: 'medium', label: '16×16' }, { value: 'hard', label: '24×16' }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Ranjau', 'Mines')}
          <input type="number" min={5} max={L.w * L.h - 10} value={custom} onChange={(e) => setCustom(Math.max(5, Number(e.target.value) || 5))} onBlur={() => start(level, custom)} className="block w-20 rounded-lg border bg-background px-3 py-1.5 text-sm text-foreground" />
        </label>
        <button type="button" className={btn} onClick={() => start(level, mineCount)}><RotateCcw className="size-4" />{t('Main baru', 'New game')}</button>
        <button type="button" aria-pressed={flagMode} className={`${btn} ${flagMode ? 'bg-brand-fill text-brand-ink' : ''}`} onClick={() => setFlagMode((f) => !f)}>{flagMode ? <Flag className="size-4" /> : <Pickaxe className="size-4" />}{flagMode ? t('Mode bendera', 'Flag mode') : t('Mode gali', 'Dig mode')}</button>
      </div>
      <p className="font-mono text-sm" aria-live="polite">
        🚩 {flagsLeft(b)} · ⏱ {secs}s{best[key] ? ` · ${t('rekor', 'best')} ${best[key]}s` : ''}
        {won && <span className="ml-2 font-medium text-brand-2">{t('Menang!', 'You won!')}</span>}
        {b.lost && <span className="ml-2 font-medium text-destructive">{t('Meledak!', 'Boom!')}</span>}
      </p>
      <div className="max-w-full overflow-auto">
        <div className="grid w-fit gap-px rounded-lg border bg-border p-px" style={{ gridTemplateColumns: `repeat(${b.w}, minmax(0, 1fr))` }}>
          {b.cells.map((c, i) => (
            <button
              key={i}
              type="button"
              aria-label={c.open ? String(c.n) : c.flag ? 'flag' : 'closed'}
              onClick={() => { if (longPressed.current) { longPressed.current = false; return } tap(i) }}
              onContextMenu={(e) => { e.preventDefault(); if (!b.lost && !won) setB(toggleFlag(b, i)) }}
              onPointerDown={() => { longPressed.current = false; clearTimeout(press.current); press.current = setTimeout(() => { longPressed.current = true; if (!b.lost && !won) setB((cur) => toggleFlag(cur, i)) }, 450) }}
              onPointerUp={() => clearTimeout(press.current)}
              onPointerLeave={() => clearTimeout(press.current)}
              className={`grid size-7 place-items-center text-sm font-bold sm:size-8 ${c.open ? 'bg-background' : 'bg-muted hover:bg-accent'} ${COLORS[c.n] ?? ''}`}
            >
              {c.open ? (c.mine ? '💣' : c.n || '') : c.flag ? '🚩' : ''}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t('Ketukan pertama selalu aman. Tekan lama atau klik kanan untuk bendera; ketuk angka yang benderanya sudah pas untuk membuka sekitarnya.', 'The first tap is always safe. Long-press or right-click to flag; tap a number whose flags match to open its neighbours.')}</p>
    </div>
  )
}

/* ---------------- Snake ---------------- */
const W = 20
const H = 20
function SnakeGame({ sound, best, onBest }: { sound: boolean; best: number; onBest: (v: number) => void }) {
  const t = useT()
  const [s, setS] = useState<Snake>(() => newSnake(W, H, randomInt))
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(130)
  const dir = useRef<Dir>('R')
  const touch = useRef<[number, number] | null>(null)

  const set = (d: Dir) => { dir.current = d; setRunning(true) }
  useEffect(() => {
    if (!running || s.dead) return
    const id = setInterval(() => {
      setS((cur) => {
        const n = step(cur, dir.current, randomInt)
        if (n.score > cur.score) beep(sound, 700, 50)
        if (n.dead) beep(sound, 120, 300)
        return n
      })
    }, speed)
    return () => clearInterval(id)
  }, [running, s.dead, speed, sound])
  useEffect(() => {
    if (s.dead) {
      setRunning(false)
      if (s.score > best) onBest(s.score)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.dead])
  useEffect(() => {
    const keys: Record<string, Dir> = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' }
    const h = (e: KeyboardEvent) => {
      const d = keys[e.key]
      if (!d || (e.target as HTMLElement).tagName === 'INPUT') return
      e.preventDefault()
      set(d)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const reset = () => { setS(newSnake(W, H, randomInt)); dir.current = 'R'; setRunning(false) }
  const cs = 16
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Kecepatan', 'Speed')} value={speed} onChange={setSpeed} options={[{ value: 190, label: t('Santai', 'Easy') }, { value: 130, label: t('Sedang', 'Medium') }, { value: 80, label: t('Cepat', 'Fast') }]} />
        <button type="button" className={btn} onClick={reset}><RotateCcw className="size-4" />{t('Main baru', 'New game')}</button>
        <button type="button" className={btn} disabled={s.dead} onClick={() => setRunning((r) => !r)}>{running ? t('Jeda', 'Pause') : t('Mulai', 'Start')}</button>
      </div>
      <p className="font-mono text-sm" aria-live="polite">{t('Skor', 'Score')} {s.score} · {t('rekor', 'best')} {Math.max(best, s.score)}{s.dead && <span className="ml-2 text-destructive">{t('Game over', 'Game over')}</span>}</p>
      <div
        className="relative touch-none rounded-lg border bg-muted/40"
        style={{ width: W * cs, height: H * cs, maxWidth: '100%' }}
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }}
        onTouchEnd={(e) => {
          const p = touch.current
          if (!p) return
          const dx = e.changedTouches[0].clientX - p[0]
          const dy = e.changedTouches[0].clientY - p[1]
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
          set(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U')
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block size-full" role="img" aria-label={t('Papan permainan ular', 'Snake board')}>
          <rect x={s.food[0] + 0.15} y={s.food[1] + 0.15} width={0.7} height={0.7} rx={0.35} className="fill-destructive" />
          {s.body.map(([x, y], i) => (
            <rect key={i} x={x + 0.05} y={y + 0.05} width={0.9} height={0.9} rx={0.25} className={i ? 'fill-brand-2' : 'fill-foreground'} />
          ))}
        </svg>
      </div>
      <div className="grid w-40 grid-cols-3 gap-1 sm:hidden" aria-label={t('Kontrol arah', 'Direction pad')}>
        {([['', ''], ['U', '↑'], ['', ''], ['L', '←'], ['D', '↓'], ['R', '→']] as [Dir | '', string][]).map(([d, l], i) =>
          d ? <button key={i} type="button" onClick={() => set(d)} className="rounded-lg border py-3 text-lg">{l}</button> : <span key={i} />,
        )}
      </div>
      <p className="text-xs text-muted-foreground">{t('Panah atau WASD, geser jari di papan, atau tombol arah. Dinding dan badan sendiri berbahaya.', 'Arrow keys or WASD, swipe on the board, or the direction pad. Walls and your own body are fatal.')}</p>
    </div>
  )
}
