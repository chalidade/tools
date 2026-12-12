import { useEffect, useRef, useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { SIDES, RPS, roll, rpsResult, type Rps } from './dice'

type Mode = 'dice' | 'coin' | 'rps' | 'who'

export default function Dadu() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('dice')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Pilih', 'Pick')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'dice', label: t('Dadu', 'Dice') },
          { value: 'coin', label: t('Koin', 'Coin') },
          { value: 'rps', label: t('Batu-gunting-kertas', 'Rock-paper-scissors') },
          { value: 'who', label: t('Siapa yang bayar?', 'Who pays?') },
        ]}
      />
      {mode === 'dice' && <Dice />}
      {mode === 'coin' && <Coin />}
      {mode === 'rps' && <RpsGame />}
      {mode === 'who' && <Who />}
      <p className="text-xs text-muted-foreground">{t('Semua acak memakai crypto.getRandomValues, tanpa bias.', 'Everything is random from crypto.getRandomValues, without bias.')}</p>
    </div>
  )
}

const btn = 'rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground'

function Dice() {
  const t = useT()
  const [sides, setSides] = useState<number>(6)
  const [count, setCount] = useState(2)
  const [vals, setVals] = useState<number[]>([])
  return (
    <div className="space-y-4">
      <Segmented label={t('Sisi', 'Sides')} value={sides} onChange={setSides} options={SIDES.map((s) => ({ value: s, label: `d${s}` }))} />
      <Segmented label={t('Jumlah dadu', 'Number of dice')} value={count} onChange={setCount} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }))} />
      <button type="button" className={btn} onClick={() => setVals(roll(sides, count))}>{t('Lempar', 'Roll')}</button>
      {vals.length > 0 && (
        <div aria-live="polite">
          <div className="flex flex-wrap gap-2">
            {vals.map((v, i) => <span key={i} className="grid size-16 place-items-center rounded-xl border bg-muted/40 text-2xl font-bold">{v}</span>)}
          </div>
          {vals.length > 1 && <p className="mt-2 text-sm text-muted-foreground">{t('Jumlah', 'Total')}: <b>{vals.reduce((a, b) => a + b, 0)}</b></p>}
        </div>
      )}
    </div>
  )
}

function Coin() {
  const t = useT()
  const [side, setSide] = useState<'h' | 't' | null>(null)
  const [tally, setTally] = useState({ h: 0, t: 0 })
  return (
    <div className="space-y-4">
      <button type="button" className={btn} onClick={() => { const s = randomInt(2) ? 'h' : 't'; setSide(s); setTally((x) => ({ ...x, [s]: x[s] + 1 })) }}>{t('Lempar koin', 'Flip coin')}</button>
      <p className="text-4xl font-bold" aria-live="polite">{side === null ? '—' : side === 'h' ? t('Gambar', 'Heads') : t('Angka', 'Tails')}</p>
      <p className="text-sm text-muted-foreground">{t('Gambar', 'Heads')} {tally.h} · {t('Angka', 'Tails')} {tally.t}</p>
    </div>
  )
}

const EMOJI: Record<Rps, string> = { rock: '✊', paper: '✋', scissors: '✌️' }

function RpsGame() {
  const t = useT()
  const [last, setLast] = useState<{ me: Rps; cpu: Rps; r: -1 | 0 | 1 } | null>(null)
  const [score, setScore] = useState({ w: 0, l: 0, d: 0 })
  const name = (r: Rps) => ({ rock: t('Batu', 'Rock'), paper: t('Kertas', 'Paper'), scissors: t('Gunting', 'Scissors') })[r]
  function play(me: Rps) {
    const cpu = RPS[randomInt(3)]
    const r = rpsResult(me, cpu)
    setLast({ me, cpu, r })
    setScore((s) => ({ w: s.w + (r === 1 ? 1 : 0), l: s.l + (r === -1 ? 1 : 0), d: s.d + (r === 0 ? 1 : 0) }))
  }
  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        {RPS.map((r) => <button key={r} type="button" onClick={() => play(r)} className="rounded-xl border px-5 py-3 text-lg hover:bg-muted" aria-label={name(r)}>{EMOJI[r]}<span className="block text-xs">{name(r)}</span></button>)}
      </div>
      {last && (
        <p className="text-lg" aria-live="polite">
          {EMOJI[last.me]} vs {EMOJI[last.cpu]} — <b>{last.r === 1 ? t('Kamu menang!', 'You win!') : last.r === -1 ? t('HP menang', 'Phone wins') : t('Seri', 'Tie')}</b>
        </p>
      )}
      <p className="text-sm text-muted-foreground">{t('Menang', 'Won')} {score.w} · {t('Kalah', 'Lost')} {score.l} · {t('Seri', 'Tied')} {score.d}</p>
    </div>
  )
}

const COLORS = ['#c8f560', '#60c8f5', '#f5a860', '#f560a8', '#a860f5', '#60f5a8', '#f56060', '#f5e060']

function Who() {
  const t = useT()
  const [how, setHow] = useState<'finger' | 'wheel'>('finger')
  return (
    <div className="space-y-4">
      <Segmented label={t('Cara', 'Method')} value={how} onChange={setHow} options={[{ value: 'finger', label: t('Jari di layar', 'Fingers') }, { value: 'wheel', label: t('Roda nama', 'Name wheel') }]} />
      {how === 'finger' ? <Fingers /> : <Wheel />}
    </div>
  )
}

function Fingers() {
  const t = useT()
  const [pts, setPts] = useState<Map<number, { x: number; y: number }>>(new Map())
  const [winner, setWinner] = useState<number | null>(null)
  const area = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const ptsRef = useRef(pts)
  ptsRef.current = pts

  function arm() {
    window.clearTimeout(timer.current)
    setWinner(null)
    if (ptsRef.current.size < 2) return
    timer.current = window.setTimeout(() => {
      const ids = [...ptsRef.current.keys()]
      setWinner(ids[randomInt(ids.length)])
      navigator.vibrate?.(150)
    }, 2500)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function update(e: React.PointerEvent, add: boolean) {
    const r = area.current!.getBoundingClientRect()
    const m = new Map(ptsRef.current)
    if (add || m.has(e.pointerId)) m.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top })
    ptsRef.current = m
    setPts(m)
    if (add) arm()
  }
  function up(e: React.PointerEvent) {
    const m = new Map(ptsRef.current)
    m.delete(e.pointerId)
    ptsRef.current = m
    setPts(m)
    arm()
  }
  return (
    <div>
      <div
        ref={area}
        onPointerDown={(e) => update(e, true)}
        onPointerMove={(e) => update(e, false)}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative h-72 select-none overflow-hidden rounded-xl border bg-muted/40"
        style={{ touchAction: 'none' }}
      >
        <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted-foreground">
          {pts.size < 2 ? t('Semua orang letakkan satu jari di sini', 'Everyone put one finger here') : winner === null ? t('Tahan… jangan angkat jari', 'Hold on… keep your finger down') : ''}
        </p>
        {[...pts.entries()].map(([id, p], i) => (
          <span
            key={id}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4"
            style={{ left: p.x, top: p.y, width: winner === id ? 110 : 70, height: winner === id ? 110 : 70, borderColor: COLORS[i % COLORS.length], background: winner === id ? COLORS[i % COLORS.length] : 'transparent' }}
          />
        ))}
      </div>
      {winner !== null && pts.has(winner) && <p className="mt-2 text-sm font-medium">{t('Yang bayar: jari yang terisi penuh!', 'This one pays: the filled circle!')}</p>}
    </div>
  )
}

function Wheel() {
  const t = useT()
  const [text, setText] = useState('')
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [res, setRes] = useState<string | null>(null)
  const names = text.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean)
  const n = names.length

  function spin() {
    if (n < 2 || spinning) return
    const pick = randomInt(n)
    const seg = 360 / n
    // The pointer is at the top; segment i is centred at i*seg + seg/2 clockwise from the top.
    const target = 360 * 6 + (360 - (pick * seg + seg / 2))
    setSpinning(true)
    setRes(null)
    setAngle((a) => a - (a % 360) + target)
    window.setTimeout(() => {
      setSpinning(false)
      setRes(names[pick])
    }, 4200)
  }
  const R = 100
  const slices = names.map((nm, i) => {
    const a0 = ((i * 360) / n - 90) * (Math.PI / 180)
    const a1 = (((i + 1) * 360) / n - 90) * (Math.PI / 180)
    const large = 360 / n > 180 ? 1 : 0
    const d = `M0 0 L${R * Math.cos(a0)} ${R * Math.sin(a0)} A${R} ${R} 0 ${large} 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)}Z`
    const mid = (a0 + a1) / 2
    return { d, nm, i, tx: 62 * Math.cos(mid), ty: 62 * Math.sin(mid), rot: (mid * 180) / Math.PI }
  })
  return (
    <div className="space-y-4">
      <label className="block max-w-xl space-y-1 text-xs font-medium text-muted-foreground">
        {t('Nama (satu per baris, minimal 2)', 'Names (one per line, at least 2)')}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </label>
      {n >= 2 && (
        <div className="relative mx-auto w-72 max-w-full">
          <div className="absolute left-1/2 -top-1 z-10 -translate-x-1/2 text-xl" aria-hidden>▼</div>
          <svg viewBox="-104 -104 208 208" className="w-full" style={{ transform: `rotate(${angle}deg)`, transition: spinning ? 'transform 4s cubic-bezier(.15,.7,.1,1)' : 'none' }}>
            {slices.map((s) => (
              <g key={s.i}>
                <path d={s.d} fill={COLORS[s.i % COLORS.length]} stroke="#111" strokeWidth="1" />
                <text x={s.tx} y={s.ty} transform={`rotate(${s.rot} ${s.tx} ${s.ty})`} textAnchor="middle" dominantBaseline="middle" fontSize={n > 12 ? 5 : 8} fill="#111">{s.nm.slice(0, 12)}</text>
              </g>
            ))}
          </svg>
        </div>
      )}
      <button type="button" disabled={n < 2 || spinning} onClick={spin} className={btn + ' disabled:opacity-50'}>{t('Putar', 'Spin')}</button>
      {res && <p className="text-2xl font-bold" aria-live="polite">{res}</p>}
    </div>
  )
}
