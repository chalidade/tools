import { useRef, useState } from 'react'
import { Eye, EyeOff, RotateCw, Shuffle } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { Back, Face } from './CardFace'
import { deal, makeDeck, pointedAt, shuffle, sortHand, spinAngle, type Card } from './deck'

type Mode = 'deal' | 'draw' | 'bottle'

export default function KartuRemi() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('deal')
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Pilih', 'Pick')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'deal', label: t('Bagi kartu', 'Deal cards') },
          { value: 'draw', label: t('Tarik kartu', 'Draw a card') },
          { value: 'bottle', label: t('Putar botol', 'Spin the bottle') },
        ]}
      />
      {mode === 'deal' && <Deal />}
      {mode === 'draw' && <Draw />}
      {mode === 'bottle' && <Bottle />}
      <p className="text-xs text-muted-foreground">{t('Kartu dikocok dengan crypto.getRandomValues dan digambar di perangkat; tidak ada yang dikirim ke mana pun.', 'Cards are shuffled with crypto.getRandomValues and drawn on this device; nothing is sent anywhere.')}</p>
    </div>
  )
}

function Deal() {
  const t = useT()
  const [players, setPlayers] = useState(4)
  const [each, setEach] = useState(5)
  const [all, setAll] = useState(false)
  const [jokers, setJokers] = useState(false)
  const [result, setResult] = useState<{ hands: Card[][]; rest: Card[] } | null>(null)
  const [turn, setTurn] = useState<number | null>(null) // whose hand is open
  const [error, setError] = useState('')

  function go() {
    const r = deal(shuffle(makeDeck(jokers), randomInt), players, all ? null : each)
    if (!r) {
      setError(t('Kartu tidak cukup untuk jumlah pemain dan kartu sebanyak itu.', 'Not enough cards for that many players and cards.'))
      return
    }
    setError('')
    setResult({ hands: r.hands.map(sortHand), rest: r.rest })
    setTurn(null)
  }
  const num = 'w-20 rounded-lg border bg-background px-3 py-2 text-sm'
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Pemain', 'Players')}
          <input type="number" min={2} max={12} value={players} onChange={(e) => setPlayers(Math.max(2, Math.min(12, Number(e.target.value) || 2)))} className={`${num} block text-foreground`} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Kartu per pemain', 'Cards each')}
          <input type="number" min={1} max={26} disabled={all} value={each} onChange={(e) => setEach(Math.max(1, Math.min(26, Number(e.target.value) || 1)))} className={`${num} block text-foreground disabled:opacity-50`} />
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> {t('Bagi habis', 'Deal all')}</label>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={jokers} onChange={(e) => setJokers(e.target.checked)} /> Joker</label>
        <button type="button" onClick={go} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink">
          <Shuffle className="size-4" /> {t('Kocok & bagi', 'Shuffle & deal')}
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {result && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{t('Edarkan HP: tiap pemain membuka tangannya sendiri, lalu menutup sebelum HP berpindah.', 'Pass the phone: each player opens their own hand, then hides it before passing on.')}</p>
          <div className="flex flex-wrap gap-2">
            {result.hands.map((_, i) => (
              <button key={i} type="button" onClick={() => setTurn(turn === i ? null : i)} aria-pressed={turn === i} className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm ${turn === i ? 'bg-brand-fill text-brand-ink' : ''}`}>
                {turn === i ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {t('Pemain', 'Player')} {i + 1}
              </button>
            ))}
          </div>
          {turn !== null ? (
            <div className="flex flex-wrap gap-2 rounded-xl border p-3">
              {result.hands[turn].map((c, i) => <Face key={i} c={c} />)}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 rounded-xl border p-3 text-sm text-muted-foreground">{t('Tangan tertutup.', 'Hands hidden.')}</div>
          )}
          <p className="text-sm text-muted-foreground">{t(`Sisa dek: ${result.rest.length} kartu.`, `${result.rest.length} cards left in the deck.`)}</p>
        </div>
      )}
    </div>
  )
}

function Draw() {
  const t = useT()
  const [jokers, setJokers] = useState(false)
  const [deck, setDeck] = useState<Card[]>(() => shuffle(makeDeck(false), randomInt))
  const [drawn, setDrawn] = useState<Card[]>([])
  const reset = (j: boolean) => {
    setJokers(j)
    setDeck(shuffle(makeDeck(j), randomInt))
    setDrawn([])
  }
  const top = drawn[drawn.length - 1]
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!deck.length} onClick={() => { setDrawn((d) => [...d, deck[0]]); setDeck((d) => d.slice(1)) }} className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink disabled:opacity-50">
          {t('Tarik kartu', 'Draw a card')}
        </button>
        <button type="button" onClick={() => reset(jokers)} className="rounded-xl border px-4 py-2 text-sm">{t('Kocok ulang', 'Reshuffle')}</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={jokers} onChange={(e) => reset(e.target.checked)} /> Joker</label>
        <span className="text-sm text-muted-foreground">{t(`Sisa ${deck.length} kartu`, `${deck.length} cards left`)}</span>
      </div>
      <div className="flex items-start gap-3">
        {deck.length > 0 ? <Back /> : <div className="h-36 w-24 rounded-lg border border-dashed" />}
        {top ? <Face c={top} /> : <div className="grid h-36 w-24 place-items-center rounded-lg border border-dashed text-xs text-muted-foreground">{t('Belum ada', 'None yet')}</div>}
      </div>
      {drawn.length > 1 && (
        <div className="flex flex-wrap gap-1">
          {drawn.slice(0, -1).reverse().map((c, i) => <Face key={i} c={c} small />)}
        </div>
      )}
    </div>
  )
}

function Bottle() {
  const t = useT()
  const [names, setNames] = useSaved<string>('kartu-remi:names', () => 'Ayu\nBudi\nCitra\nDimas\nEka')
  const list = names.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 12)
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const n = list.length

  function spin() {
    if (spinning || n < 2) return
    const next = angle + spinAngle(4 + randomInt(3), randomInt)
    setSpinning(true)
    setPicked(null)
    setAngle(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSpinning(false)
      setPicked(list[pointedAt(next, n)])
    }, 3200)
  }
  return (
    <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
      <label className="space-y-1 text-xs font-medium text-muted-foreground">
        {t('Nama pemain (satu per baris, 2–12)', 'Players (one per line, 2–12)')}
        <textarea value={names} onChange={(e) => setNames(e.target.value)} rows={8} className="block w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground" />
      </label>
      <div className="space-y-3">
        <div className="relative mx-auto size-72 rounded-full border">
          {list.map((name, i) => {
            const a = (i / Math.max(n, 1)) * 2 * Math.PI
            return (
              <span key={i} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 text-xs ${picked === name && !spinning ? 'bg-brand-fill text-brand-ink' : 'bg-muted'}`} style={{ left: `${50 + 42 * Math.sin(a)}%`, top: `${50 - 42 * Math.cos(a)}%` }}>
                {name}
              </span>
            )
          })}
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-32 w-6 origin-center" style={{ transform: `rotate(${angle}deg)`, transition: spinning ? 'transform 3.2s cubic-bezier(.12,.7,.15,1)' : 'none' }} aria-hidden>
              <div className="mx-auto h-1/2 w-4 rounded-t-full bg-brand-fill" />
              <div className="mx-auto h-1/2 w-6 rounded-b-md border bg-muted" />
            </div>
          </div>
        </div>
        <div className="text-center">
          <button type="button" disabled={spinning || n < 2} onClick={spin} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-2 text-sm font-medium text-brand-ink disabled:opacity-50">
            <RotateCw className="size-4" /> {t('Putar', 'Spin')}
          </button>
          <p aria-live="polite" className="mt-2 min-h-6 text-lg font-medium">{picked && !spinning ? picked : ''}</p>
        </div>
      </div>
    </div>
  )
}
