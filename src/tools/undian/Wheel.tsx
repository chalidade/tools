import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Shuffle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { locale, useT } from '@/lib/i18n'
import { playTone, unlockAudio } from '@/lib/alarm'
import { parseNames, randomInt, uniqueNames } from './draw'
import { shuffle, WHEEL_COLORS, wheelTarget } from './teams'

const KEY = 'tools:roda:v1'

type Spin = { name: string; at: number }
type Saved = { text: string; remove: boolean; sound: boolean; history: Spin[] }

function load(): Saved {
  const empty: Saved = { text: '', remove: false, sound: true, history: [] }
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v && typeof v.text === 'string') return { ...empty, ...v, history: Array.isArray(v.history) ? v.history : [] }
    // First visit: start from the names already typed into the draw.
    const draw = JSON.parse(localStorage.getItem('tools:undian:v1') ?? 'null')
    if (draw && typeof draw.text === 'string') return { ...empty, text: draw.text }
  } catch {
    // Storage blocked or corrupted.
  }
  return empty
}

const SIZE = 320
const R = SIZE / 2

function slicePath(i: number, n: number) {
  if (n === 1) return `M ${R} 0 A ${R} ${R} 0 1 1 ${R - 0.01} 0 Z`
  const a0 = (i / n) * 2 * Math.PI
  const a1 = ((i + 1) / n) * 2 * Math.PI
  const p = (a: number) => `${R + R * Math.sin(a)} ${R - R * Math.cos(a)}`
  return `M ${R} ${R} L ${p(a0)} A ${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z`
}

/** Spin wheel: the winner is picked with crypto randomness first, then the wheel animates to it. */
export default function Wheel() {
  const t = useT()
  const stage = useStage({ landscape: false })
  const [saved] = useState(load)
  const [text, setText] = useState(saved.text)
  const [remove, setRemove] = useState(saved.remove)
  const [sound, setSound] = useState(saved.sound)
  const [history, setHistory] = useState<Spin[]>(saved.history)
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)
  const pending = useRef<string | null>(null)
  const timer = useRef(0)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ text, remove, sound, history }))
    } catch {
      // Not remembered, still works.
    }
  }, [text, remove, sound, history])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const names = uniqueNames(parseNames(text)).slice(0, 200)
  const n = names.length
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

  function finish() {
    const name = pending.current
    pending.current = null
    setSpinning(false)
    if (!name) return
    setWinner(name)
    setHistory((h) => [{ name, at: Date.now() }, ...h].slice(0, 100))
    if (sound) playTone('chime', 0.4)
  }

  function spin() {
    if (spinning || n < 2) return
    if (sound) unlockAudio()
    const i = randomInt(n)
    pending.current = names[i]
    setWinner(null)
    setSpinning(true)
    setRotation((r) => wheelTarget(r, i, n, reduce ? 0 : 6))
    // transitionend can be skipped (hidden tab, reduced motion): a timer backs it up.
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(finish, reduce ? 50 : 5300)
  }

  function removeWinner() {
    if (!winner) return
    const lines = text.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean)
    const at = lines.findIndex((l) => l.replace(/\s+/g, ' ').toLowerCase() === winner.toLowerCase())
    if (at >= 0) lines.splice(at, 1)
    setText(lines.join('\n'))
    setWinner(null)
  }

  useEffect(() => {
    if (remove && winner && !spinning) {
      const id = window.setTimeout(removeWinner, 2500)
      return () => window.clearTimeout(id)
    }
  }, [remove, winner, spinning]) // eslint-disable-line react-hooks/exhaustive-deps

  const fontSize = n > 40 ? 7 : n > 24 ? 9 : n > 12 ? 11 : 13
  const maxChars = n > 40 ? 14 : 18

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <Stage stage={stage} title={t('Roda putar', 'Spin wheel')} className="space-y-4">
          <div className={`flex flex-col items-center gap-4 ${stage.full ? 'flex-1 justify-center' : ''}`}>
            <div className="relative" style={{ width: stage.full ? 'min(85vh, 92vw)' : 'min(100%, 26rem)', aspectRatio: '1' }}>
              <svg viewBox={`-6 -6 ${SIZE + 12} ${SIZE + 12}`} className="size-full drop-shadow" role="img" aria-label={t('Roda putar', 'Spin wheel')}>
                <g
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transformOrigin: `${R}px ${R}px`,
                    transition: spinning && !reduce ? 'transform 5.2s cubic-bezier(0.12, 0.6, 0.08, 1)' : 'none',
                  }}
                  onTransitionEnd={() => {
                    window.clearTimeout(timer.current)
                    finish()
                  }}
                >
                  {n === 0 ? (
                    <circle cx={R} cy={R} r={R} className="fill-muted" />
                  ) : (
                    names.map((name, i) => {
                      const mid = ((i + 0.5) / n) * 360
                      const label = name.length > maxChars ? name.slice(0, maxChars - 1) + '…' : name
                      return (
                        <g key={name + i}>
                          <path d={slicePath(i, n)} fill={WHEEL_COLORS[i % WHEEL_COLORS.length]} stroke="#0a0a0a" strokeWidth={n > 60 ? 0.3 : 1} />
                          <text
                            transform={`rotate(${mid - 90} ${R} ${R})`}
                            x={SIZE - 12}
                            y={R}
                            textAnchor="end"
                            dominantBaseline="middle"
                            fontSize={fontSize}
                            fontWeight={600}
                            fill="#0a0a0a"
                          >
                            {label}
                          </text>
                        </g>
                      )
                    })
                  )}
                </g>
                <circle cx={R} cy={R} r={18} fill="#0a0a0a" stroke="#fafafa" strokeWidth={3} />
                <path d={`M ${R - 12} -6 L ${R + 12} -6 L ${R} 22 Z`} fill="#fafafa" stroke="#0a0a0a" strokeWidth={2} />
              </svg>
            </div>
            <div aria-live="polite" className="min-h-12 text-center">
              {winner ? (
                <p className="text-3xl font-semibold">🎉 {winner}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {spinning ? t('Memutar…', 'Spinning…') : n < 2 ? t('Isi minimal 2 nama.', 'Add at least 2 names.') : t('Tekan Putar.', 'Press Spin.')}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="lg" onClick={spin} disabled={spinning || n < 2} className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
                {t('Putar', 'Spin')}
              </Button>
              {winner && !remove && (
                <Button size="lg" variant="outline" onClick={removeWinner}>
                  {t('Keluarkan pemenang', 'Remove winner')}
                </Button>
              )}
              {!stage.full && <StageButton onClick={stage.enter} />}
            </div>
          </div>
        </Stage>

        <div className="space-y-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Isi roda (satu per baris)', 'Wheel entries (one per line)')}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              disabled={spinning}
              className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder={t('Ani\nBudi\nCitra\nDewi', 'Ann\nBen\nCara\nDan')}
            />
          </label>
          <p className="text-xs text-muted-foreground">{t(`${n} isian`, `${n} entries`)}{n >= 200 && t(' (maksimal 200)', ' (200 max)')}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={spinning || n < 2} onClick={() => setText(shuffle(names).join('\n'))}>
              <Shuffle /> {t('Acak urutan', 'Shuffle')}
            </Button>
            <Button variant="outline" size="sm" disabled={spinning} onClick={() => setText('Ya\nTidak')}>
              {t('Ya / Tidak', 'Yes / No')}
            </Button>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remove} onChange={(e) => setRemove(e.target.checked)} />
            {t('Keluarkan pemenang otomatis', 'Remove the winner automatically')}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
            {t('Bunyi saat berhenti', 'Sound when it stops')}
          </label>
        </div>
      </div>

      {history.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">{t('Riwayat putaran', 'Spin history')}</h2>
            <div className="flex gap-2">
              <CopyButton text={history.map((h) => h.name).join('\n')} variant="ghost" label={t('Salin', 'Copy')} />
              <Button variant="ghost" size="sm" onClick={() => setHistory([])}>
                <RotateCcw /> {t('Hapus', 'Clear')}
              </Button>
            </div>
          </div>
          <ol className="max-h-60 divide-y overflow-auto rounded-xl border text-sm">
            {history.map((h, i) => (
              <li key={h.at + '-' + i} className="flex justify-between gap-3 px-3 py-2">
                <span className="font-medium">
                  {history.length - i}. {h.name}
                </span>
                <span className="text-xs text-muted-foreground">{new Date(h.at).toLocaleTimeString(locale(), { timeStyle: 'short' })}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          'Pemenang dipilih dulu dengan crypto.getRandomValues (adil, tanpa bias), lalu roda berputar ke sana. Isi roda hanya disimpan di perangkat ini.',
          'The winner is chosen first with crypto.getRandomValues (fair, unbiased), then the wheel spins to it. Entries stay on this device only.',
        )}
      </p>
    </div>
  )
}
