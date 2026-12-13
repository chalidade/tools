import { useEffect, useMemo, useRef, useState } from 'react'
import { Dices, RotateCcw, Undo2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import {
  bestMove, fromFen, inCheck, legalMoves, play, START_FEN, status as chessStatus,
  type Kind, type Move, type Piece, type Position,
} from './chess'
import {
  cellCentre, congklakComputer, congklakPlay, congklakStart, damApply, damComputer, damMoves, damStart,
  holesOf, moveToken, parseJumps, randomJumps, storeOf, tttComputer, tttWinner,
  type CongklakState, type CongklakStep, type Dam, type DamMove, type Jump,
} from './games'

type Game = 'catur' | 'dam' | 'congklak' | 'ular' | 'ttt'
type Opp = 'two' | 1 | 2 | 3

const btn = 'inline-flex items-center gap-1.5 rounded-xl border bg-background px-3 py-2 text-sm hover:bg-muted'
const primary = 'inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50'

export default function PermainanPapan() {
  const t = useT()
  const [game, setGame] = useState<Game>('catur')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Permainan', 'Game')}
        value={game}
        onChange={setGame}
        options={[
          { value: 'catur', label: t('Catur', 'Chess') },
          { value: 'dam', label: t('Dam', 'Draughts') },
          { value: 'congklak', label: 'Congklak' },
          { value: 'ular', label: t('Ular tangga', 'Snakes & ladders') },
          { value: 'ttt', label: 'Tic-tac-toe' },
        ]}
      />
      {game === 'catur' && <Chess />}
      {game === 'dam' && <Draughts />}
      {game === 'congklak' && <Congklak />}
      {game === 'ular' && <Snakes />}
      {game === 'ttt' && <Ttt />}
      <p className="text-xs text-muted-foreground">
        {t('Dua pemain bergantian di satu perangkat. Papan dan bidak digambar sendiri, tanpa unggahan apa pun.', 'Two players take turns on one device. Boards and pieces are drawn here, nothing is uploaded.')}
      </p>
    </div>
  )
}

function OppPicker({ value, onChange, levels = 3 }: { value: Opp; onChange: (o: Opp) => void; levels?: 1 | 2 | 3 }) {
  const t = useT()
  const all: { value: Opp; label: string }[] = [
    { value: 'two', label: t('Dua pemain', 'Two players') },
    { value: 1, label: t('Komputer: mudah', 'Computer: easy') },
    { value: 2, label: t('Komputer: sedang', 'Computer: medium') },
    { value: 3, label: t('Komputer: sulit', 'Computer: hard') },
  ]
  return <Segmented label={t('Lawan', 'Opponent')} value={value} onChange={onChange} options={all.filter((o) => o.value === 'two' || (o.value as number) <= levels)} />
}

// ------------------------------------------------------------------ chess

// Solid glyphs for both sides (the colour does the rest); the selector keeps iOS from drawing emoji.
const GLYPH: Record<Kind, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' }
const sqName = (i: number) => 'abcdefgh'[i & 7] + (8 - (i >> 3))

function Chess() {
  const t = useT()
  const [opp, setOpp] = useState<Opp>(2)
  const [hist, setHist] = useState<Position[]>([fromFen(START_FEN)])
  const [last, setLast] = useState<Move | null>(null)
  const [sel, setSel] = useState<number | null>(null)
  const [promo, setPromo] = useState<Move[] | null>(null)
  const [flip, setFlip] = useState(false)
  const pos = hist[hist.length - 1]
  const moves = useMemo(() => legalMoves(pos), [pos])
  const st = chessStatus(pos)
  const over = st === 'mate' || st === 'stalemate' || st === 'draw50' || st === 'material'
  const cpuTurn = opp !== 'two' && pos.turn === 'b' && !over

  useEffect(() => {
    if (!cpuTurn) return
    const id = setTimeout(() => {
      const m = bestMove(pos, opp as 1 | 2 | 3)
      if (m) {
        setHist((h) => [...h, play(pos, m)])
        setLast(m)
      }
    }, 80)
    return () => clearTimeout(id)
  }, [cpuTurn, pos, opp])

  function reset() {
    setHist([fromFen(START_FEN)])
    setLast(null)
    setSel(null)
    setPromo(null)
  }
  function undo() {
    const n = opp === 'two' ? 1 : hist.length > 2 ? 2 : 1
    setHist((h) => h.slice(0, Math.max(1, h.length - n)))
    setLast(null)
    setSel(null)
  }
  function commit(m: Move) {
    setHist((h) => [...h, play(pos, m)])
    setLast(m)
    setSel(null)
    setPromo(null)
  }
  function click(i: number) {
    if (over || cpuTurn || promo) return
    const mine = pos.board[i] && pos.board[i][0] === pos.turn
    if (sel !== null) {
      const options = moves.filter((m) => m.from === sel && m.to === i)
      if (options.length > 1) return setPromo(options)
      if (options.length === 1) return commit(options[0])
    }
    setSel(mine ? i : null)
  }

  const targets = sel === null ? [] : moves.filter((m) => m.from === sel).map((m) => m.to)
  const checkSq = inCheck(pos) ? pos.board.indexOf(`${pos.turn}K`) : -1
  const order = Array.from({ length: 64 }, (_, i) => (flip ? 63 - i : i))
  const msg =
    st === 'mate' ? t(`Skakmat — ${pos.turn === 'w' ? 'Hitam' : 'Putih'} menang`, `Checkmate — ${pos.turn === 'w' ? 'Black' : 'White'} wins`)
    : st === 'stalemate' ? t('Remis (pat)', 'Draw (stalemate)')
    : st === 'draw50' ? t('Remis (aturan 50 langkah)', 'Draw (50-move rule)')
    : st === 'material' ? t('Remis (bidak tidak cukup)', 'Draw (insufficient material)')
    : `${pos.turn === 'w' ? t('Giliran Putih', "White's move") : t('Giliran Hitam', "Black's move")}${st === 'check' ? t(' — skak!', ' — check!') : ''}`

  return (
    <div className="space-y-4">
      <OppPicker value={opp} onChange={(o) => { setOpp(o); reset() }} />
      <p className="text-sm font-medium" aria-live="polite">{cpuTurn ? t('Komputer berpikir…', 'Computer is thinking…') : msg}</p>
      <div className="mx-auto grid max-w-md grid-cols-8 overflow-hidden rounded-lg border" role="grid" aria-label={t('Papan catur', 'Chess board')}>
        {order.map((i) => {
          const pc = pos.board[i] as Piece
          const dark = ((i >> 3) + (i & 7)) % 2 === 1
          const isLast = last && (last.from === i || last.to === i)
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              aria-label={`${sqName(i)}${pc ? ' ' + pc : ''}`}
              onClick={() => click(i)}
              className={cn(
                'relative grid aspect-square place-items-center text-[min(8vw,2.6rem)] leading-none',
                dark ? 'bg-emerald-800/70' : 'bg-amber-100/90 dark:bg-amber-100/70',
                isLast && 'ring-2 ring-inset ring-yellow-400/80',
                sel === i && 'ring-4 ring-inset ring-primary',
                checkSq === i && 'bg-red-500/70',
              )}
            >
              {pc && (
                <span className={pc[0] === 'w' ? 'text-white [text-shadow:0_0_2px_#000,0_0_2px_#000,0_0_1px_#000]' : 'text-neutral-900 [text-shadow:0_0_1px_#fff]'}>
                  {GLYPH[pc[1] as Kind]}&#xFE0E;
                </span>
              )}
              {targets.includes(i) && <span className={cn('absolute rounded-full bg-primary/70', pc ? 'inset-1 bg-transparent ring-4 ring-primary/70' : 'size-1/4')} />}
            </button>
          )
        })}
      </div>
      {promo && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">{t('Promosi jadi:', 'Promote to:')}</span>
          {promo.map((m) => (
            <button key={m.promo} type="button" className={btn} onClick={() => commit(m)}>
              <span className="text-xl">{GLYPH[m.promo as Kind]}&#xFE0E;</span> {m.promo}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={undo} disabled={hist.length < 2}><Undo2 className="size-4" />{t('Batalkan langkah', 'Undo')}</button>
        <button type="button" className={btn} onClick={() => setFlip((f) => !f)}>{t('Balik papan', 'Flip board')}</button>
        <button type="button" className={btn} onClick={reset}><RotateCcw className="size-4" />{t('Main lagi', 'New game')}</button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ draughts

function Draughts() {
  const t = useT()
  const [opp, setOpp] = useState<Opp>(2)
  const [hist, setHist] = useState<{ b: Dam; side: 'w' | 'b' }[]>([{ b: damStart(), side: 'w' }])
  const [sel, setSel] = useState<number | null>(null)
  const { b, side } = hist[hist.length - 1]
  const moves = useMemo(() => damMoves(b, side), [b, side])
  const over = moves.length === 0
  const cpuTurn = opp !== 'two' && side === 'b' && !over

  useEffect(() => {
    if (!cpuTurn) return
    const id = setTimeout(() => {
      const m = damComputer(b, 'b', opp as 1 | 2 | 3)
      if (m) setHist((h) => [...h, { b: damApply(b, m), side: 'w' }])
    }, 120)
    return () => clearTimeout(id)
  }, [cpuTurn, b, opp])

  const reset = () => { setHist([{ b: damStart(), side: 'w' }]); setSel(null) }
  function click(i: number) {
    if (over || cpuTurn) return
    if (sel !== null) {
      const m = moves.find((x) => x.path[0] === sel && x.path[x.path.length - 1] === i)
      if (m) {
        setHist((h) => [...h, { b: damApply(b, m as DamMove), side: side === 'w' ? 'b' : 'w' }])
        return setSel(null)
      }
    }
    setSel(b[i] && b[i].toLowerCase() === side && moves.some((m) => m.path[0] === i) ? i : null)
  }
  const targets = sel === null ? [] : moves.filter((m) => m.path[0] === sel).map((m) => m.path[m.path.length - 1])
  const mustCapture = moves.length > 0 && moves[0].captured.length > 0
  const count = (c: string) => b.filter((p) => p && p.toLowerCase() === c).length
  const winner = side === 'w' ? t('Hitam', 'Black') : t('Putih', 'White')
  return (
    <div className="space-y-4">
      <OppPicker value={opp} onChange={(o) => { setOpp(o); reset() }} />
      <p className="text-sm font-medium" aria-live="polite">
        {over ? t(`${winner} menang`, `${winner} wins`) : cpuTurn ? t('Komputer berpikir…', 'Computer is thinking…') : `${side === 'w' ? t('Giliran Putih', "White's move") : t('Giliran Hitam', "Black's move")}${mustCapture ? t(' — wajib makan', ' — must capture') : ''}`}
        <span className="ml-3 font-normal text-muted-foreground">{t('Putih', 'White')} {count('w')} · {t('Hitam', 'Black')} {count('b')}</span>
      </p>
      <div className="mx-auto grid max-w-md grid-cols-8 overflow-hidden rounded-lg border" role="grid" aria-label={t('Papan dam', 'Draughts board')}>
        {Array.from({ length: 64 }, (_, i) => {
          const dark = ((i >> 3) + (i & 7)) % 2 === 1
          const p = b[i]
          return (
            <button key={i} type="button" role="gridcell" disabled={!dark} onClick={() => click(i)}
              aria-label={`${sqName(i)}${p ? ' ' + p : ''}`}
              className={cn('relative grid aspect-square place-items-center', dark ? 'bg-emerald-800/70' : 'bg-amber-100/90 dark:bg-amber-100/70', sel === i && 'ring-4 ring-inset ring-primary')}>
              {p && (
                <span className={cn('grid size-[78%] place-items-center rounded-full border-2 text-sm font-bold shadow', p.toLowerCase() === 'w' ? 'border-neutral-300 bg-neutral-100 text-neutral-700' : 'border-neutral-950 bg-neutral-800 text-neutral-200')}>
                  {p === p.toUpperCase() ? '♛︎' : ''}
                </span>
              )}
              {targets.includes(i) && <span className="absolute size-1/4 rounded-full bg-primary/70" />}
            </button>
          )
        })}
      </div>
      <div className="flex gap-2">
        <button type="button" className={btn} onClick={() => { setHist((h) => h.slice(0, Math.max(1, h.length - (opp === 'two' || h.length < 3 ? 1 : 2)))); setSel(null) }} disabled={hist.length < 2}><Undo2 className="size-4" />{t('Batalkan langkah', 'Undo')}</button>
        <button type="button" className={btn} onClick={reset}><RotateCcw className="size-4" />{t('Main lagi', 'New game')}</button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ congklak

function Congklak() {
  const t = useT()
  const [opp, setOpp] = useState<Opp>(2)
  const [state, setState] = useState<CongklakState>(congklakStart)
  const [view, setView] = useState<CongklakStep>(() => ({ h: congklakStart().h, hand: 0, at: -1 }))
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  function go(hole: number) {
    if (busy || state.over || state.h[hole] === 0) return
    const r = congklakPlay(state, hole)
    setBusy(true)
    let k = 0
    const tick = () => {
      setView(r.steps[k])
      k++
      if (k < r.steps.length) timer.current = setTimeout(tick, 170)
      else {
        setState(r.state)
        setBusy(false)
      }
    }
    tick()
  }
  const cpuTurn = opp !== 'two' && state.turn === 1 && !state.over && !busy
  useEffect(() => {
    if (!cpuTurn) return
    const id = setTimeout(() => go(congklakComputer(state)), 500)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpuTurn, state])

  function reset() {
    clearTimeout(timer.current)
    const s = congklakStart()
    setState(s)
    setView({ h: s.h, hand: 0, at: -1 })
    setBusy(false)
  }
  const h = busy ? view.h : state.h
  const top = [14, 13, 12, 11, 10, 9, 8]
  const bottom = [0, 1, 2, 3, 4, 5, 6]
  const names = opp === 'two' ? [t('Pemain 1', 'Player 1'), t('Pemain 2', 'Player 2')] : [t('Kamu', 'You'), t('Komputer', 'Computer')]
  const hole = (i: number) => {
    const playable = !busy && !state.over && !cpuTurn && holesOf(state.turn).includes(i) && h[i] > 0
    return (
      <button key={i} type="button" disabled={!playable} onClick={() => go(i)} aria-label={`${i}: ${h[i]}`}
        className={cn('grid aspect-square place-items-center rounded-full border bg-amber-800/30 text-sm font-semibold transition-colors', playable && 'ring-2 ring-primary/60 hover:bg-amber-700/40', view.at === i && busy && 'bg-primary/40')}>
        {h[i]}
      </button>
    )
  }
  const winnerText = state.over ? (h[7] === h[15] ? t('Seri', 'Draw') : t(`${names[h[7] > h[15] ? 0 : 1]} menang`, `${names[h[7] > h[15] ? 0 : 1]} wins`)) : ''
  return (
    <div className="space-y-4">
      <OppPicker value={opp} onChange={(o) => { setOpp(o); reset() }} levels={1} />
      <p className="text-sm font-medium" aria-live="polite">
        {state.over ? winnerText : t(`Giliran ${names[state.turn]}`, `${names[state.turn]}'s turn`)}
        {busy && view.hand > 0 && <span className="ml-2 font-normal text-muted-foreground">{t('Di tangan', 'In hand')}: {view.hand}</span>}
        {busy && view.note === 'again' && <span className="ml-2 text-primary">{t('Jalan lagi!', 'Go again!')}</span>}
        {busy && view.note === 'capture' && <span className="ml-2 text-primary">{t('Tembak!', 'Capture!')}</span>}
      </p>
      <div className="mx-auto flex max-w-xl items-stretch gap-2 rounded-2xl border bg-amber-900/20 p-3">
        <div className="grid w-14 place-items-center rounded-2xl border bg-amber-900/30 text-lg font-bold" aria-label={names[1]}>{h[15]}</div>
        <div className="grid flex-1 gap-2">
          <div className="grid grid-cols-7 gap-2">{top.map(hole)}</div>
          <div className="grid grid-cols-7 gap-2">{bottom.map(hole)}</div>
        </div>
        <div className="grid w-14 place-items-center rounded-2xl border bg-amber-900/30 text-lg font-bold" aria-label={names[0]}>{h[storeOf(0)]}</div>
      </div>
      <p className="text-xs text-muted-foreground">{t('Pemain 1 di baris bawah, biji berjalan ke kanan; Pemain 2 di baris atas, ke kiri. Berhenti di lumbung sendiri = jalan lagi, di lubang berisi = lanjut, di lubang kosong sendiri = tembak biji lawan di seberang.', 'Player 1 plays the bottom row, seeds go right; Player 2 plays the top row, seeds go left. Ending in your own store = go again, in a filled hole = keep sowing, in your own empty hole = capture the opposite hole.')}</p>
      <button type="button" className={btn} onClick={reset}><RotateCcw className="size-4" />{t('Main lagi', 'New game')}</button>
    </div>
  )
}

// ------------------------------------------------------------------ snakes and ladders

const TOKENS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308']
const DEFAULT_JUMPS = '4-25, 13-46, 33-49, 42-63, 50-69, 62-81, 74-92, 99-78, 95-75, 92-88, 89-68, 64-60, 54-34, 43-18, 27-5'

function Snakes() {
  const t = useT()
  const [size, setSize] = useState(10)
  const cells = size * size
  const [text, setText] = useState(DEFAULT_JUMPS)
  const [n, setN] = useState(2)
  const [pos, setPos] = useState<number[]>([1, 1, 1, 1])
  const [turn, setTurn] = useState(0)
  const [log, setLog] = useState('')
  const [die, setDie] = useState<number | null>(null)
  const [winner, setWinner] = useState<number | null>(null)
  const parsed = useMemo(() => parseJumps(text, cells), [text, cells])
  const jumps: Jump[] = parsed.error ? [] : parsed.jumps

  function reset() { setPos([1, 1, 1, 1]); setTurn(0); setLog(''); setDie(null); setWinner(null) }
  function roll() {
    if (winner !== null || parsed.error) return
    const r = 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 6)
    const { stop, end } = moveToken(pos[turn], r, cells, jumps)
    const name = t(`Pemain ${turn + 1}`, `Player ${turn + 1}`)
    setDie(r)
    setPos((p) => p.map((v, i) => (i === turn ? end : v)))
    setLog(`${name}: ${r} → ${stop}${end !== stop ? (end > stop ? t(` · naik tangga ke ${end}`, ` · ladder up to ${end}`) : t(` · digigit ular ke ${end}`, ` · snake down to ${end}`)) : ''}`)
    if (end === cells) setWinner(turn)
    else setTurn((turn + 1) % n)
  }
  const cell = 100 / size
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Pemain', 'Players')} value={n} onChange={(v) => { setN(v); reset() }} options={[2, 3, 4].map((v) => ({ value: v, label: String(v) }))} />
        <Segmented label={t('Ukuran papan', 'Board size')} value={size} onChange={(v) => { setSize(v); setText(v === 10 ? DEFAULT_JUMPS : v === 8 ? '3-22, 11-30, 27-46, 41-60, 17-4, 38-20, 54-34, 62-45' : '3-14, 8-22, 20-31, 17-5, 27-12, 34-23'); reset() }} options={[{ value: 6, label: '6×6' }, { value: 8, label: '8×8' }, { value: 10, label: '10×10' }]} />
      </div>
      <div className="relative mx-auto aspect-square max-w-md overflow-hidden rounded-lg border">
        <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
          {Array.from({ length: cells }, (_, k) => {
            const rowTop = Math.floor(k / size)
            const rowFromBottom = size - 1 - rowTop
            const col = k % size
            const num = rowFromBottom * size + (rowFromBottom % 2 === 0 ? col : size - 1 - col) + 1
            return <div key={k} className={cn('p-0.5 text-[0.55rem] text-muted-foreground', (rowTop + col) % 2 ? 'bg-muted/60' : 'bg-background')}>{num}</div>
          })}
        </div>
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          {jumps.map((j) => {
            const a = cellCentre(j.from, size)
            const b = cellCentre(j.to, size)
            const up = j.to > j.from
            const mx = (a.x + b.x) * 50 + (a.y - b.y) * 12
            const my = (a.y + b.y) * 50 + (b.x - a.x) * 12
            return up ? (
              <g key={j.from} stroke="#16a34a" strokeWidth="1.1" strokeLinecap="round">
                <line x1={a.x * 100 - 1.2} y1={a.y * 100} x2={b.x * 100 - 1.2} y2={b.y * 100} />
                <line x1={a.x * 100 + 1.2} y1={a.y * 100} x2={b.x * 100 + 1.2} y2={b.y * 100} />
              </g>
            ) : (
              <g key={j.from}>
                <path d={`M${a.x * 100} ${a.y * 100} Q${mx} ${my} ${b.x * 100} ${b.y * 100}`} stroke="#dc2626" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                <circle cx={a.x * 100} cy={a.y * 100} r="1.6" fill="#dc2626" />
              </g>
            )
          })}
          {pos.slice(0, n).map((p, i) => {
            const c = cellCentre(p, size)
            return <circle key={i} cx={c.x * 100 + (i % 2 ? 1.4 : -1.4) * (100 / size / 10)} cy={c.y * 100 + (i > 1 ? 1.4 : -1.4) * (100 / size / 10)} r={cell / 5} fill={TOKENS[i]} stroke="#fff" strokeWidth="0.6" />
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primary} onClick={roll} disabled={winner !== null || !!parsed.error}><Dices className="size-4" />{t('Lempar dadu', 'Roll')}</button>
        <button type="button" className={btn} onClick={reset}><RotateCcw className="size-4" />{t('Main lagi', 'New game')}</button>
        {die !== null && <span className="grid size-10 place-items-center rounded-lg border text-xl font-bold">{die}</span>}
      </div>
      <p className="text-sm" aria-live="polite">
        {winner !== null ? <b>{t(`Pemain ${winner + 1} menang!`, `Player ${winner + 1} wins!`)}</b> : <><span className="mr-1 inline-block size-3 rounded-full align-middle" style={{ background: TOKENS[turn] }} />{t(`Giliran Pemain ${turn + 1}`, `Player ${turn + 1}'s turn`)}</>}
        {log && <span className="ml-3 text-muted-foreground">{log}</span>}
      </p>
      <details className="rounded-xl border p-3">
        <summary className="cursor-pointer text-sm font-medium">{t('Atur ular & tangga sendiri', 'Edit snakes & ladders')}</summary>
        <div className="mt-3 space-y-2">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full rounded-lg border bg-background p-2 font-mono text-sm" aria-label={t('Daftar ular dan tangga', 'List of snakes and ladders')} />
          <p className="text-xs text-muted-foreground">{t('Tulis "dari-ke" dipisah koma. Ke angka lebih besar = tangga, ke angka lebih kecil = ular. Contoh: 4-25, 99-78.', 'Write "from-to" separated by commas. To a bigger number = ladder, to a smaller one = snake. Example: 4-25, 99-78.')}</p>
          {parsed.error && <p role="alert" className="text-xs text-destructive">{t(`Tidak valid: ${parsed.error}`, `Invalid: ${parsed.error}`)}</p>}
          <button type="button" className={btn} onClick={() => { setText(randomJumps(cells, Math.round(size * 0.8), Math.round(size * 0.8)).map((j) => `${j.from}-${j.to}`).join(', ')); reset() }}>{t('Acak papan', 'Randomise board')}</button>
        </div>
      </details>
    </div>
  )
}

// ------------------------------------------------------------------ tic-tac-toe

function Ttt() {
  const t = useT()
  const [opp, setOpp] = useState<0 | 1 | 2>(2)
  const [b, setB] = useState<string[]>(Array(9).fill(''))
  const [turn, setTurn] = useState('X')
  const [score, setScore] = useState({ X: 0, O: 0, d: 0 })
  const win = tttWinner(b)
  const full = b.every(Boolean)
  const over = !!win || full
  const cpu = opp !== 0 && turn === 'O' && !over

  function put(i: number, who: string) {
    const nb = b.slice()
    nb[i] = who
    setB(nb)
    const w = tttWinner(nb)
    if (w) setScore((s) => ({ ...s, [w.who]: s[w.who as 'X' | 'O'] + 1 }))
    else if (nb.every(Boolean)) setScore((s) => ({ ...s, d: s.d + 1 }))
    setTurn(who === 'X' ? 'O' : 'X')
  }
  useEffect(() => {
    if (!cpu) return
    const id = setTimeout(() => put(tttComputer(b.slice(), 'O', opp as 1 | 2), 'O'), 300)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpu, b])
  const next = () => { setB(Array(9).fill('')); setTurn('X') }
  return (
    <div className="space-y-4">
      <Segmented label={t('Lawan', 'Opponent')} value={opp} onChange={(o) => { setOpp(o); next(); setScore({ X: 0, O: 0, d: 0 }) }} options={[{ value: 0, label: t('Dua pemain', 'Two players') }, { value: 1, label: t('Komputer: mudah', 'Computer: easy') }, { value: 2, label: t('Komputer: tak terkalahkan', 'Computer: unbeatable') }]} />
      <div className="mx-auto grid max-w-[18rem] grid-cols-3 gap-2" role="grid" aria-label="Tic-tac-toe">
        {b.map((v, i) => (
          <button key={i} type="button" role="gridcell" disabled={!!v || over || cpu} onClick={() => put(i, turn)}
            aria-label={`${i + 1}${v ? ' ' + v : ''}`}
            className={cn('grid aspect-square place-items-center rounded-xl border bg-muted/40 text-4xl font-bold', v === 'X' ? 'text-primary' : 'text-foreground', win?.line.includes(i) && 'bg-primary/20')}>
            {v}
          </button>
        ))}
      </div>
      <p className="text-sm font-medium" aria-live="polite">{win ? t(`${win.who} menang!`, `${win.who} wins!`) : full ? t('Seri', 'Draw') : t(`Giliran ${turn}`, `${turn}'s turn`)}</p>
      <p className="text-sm text-muted-foreground">X {score.X} · O {score.O} · {t('Seri', 'Draws')} {score.d}</p>
      <button type="button" className={btn} onClick={next}><RotateCcw className="size-4" />{t('Ronde baru', 'New round')}</button>
    </div>
  )
}
