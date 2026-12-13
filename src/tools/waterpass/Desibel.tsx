import { useEffect, useRef, useState } from 'react'
import { Mic, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { openMic, micError } from '@/lib/mic'
import { useT } from '@/lib/i18n'
import { useWakeLock } from '@/lib/alarm'
import { cn } from '@/lib/utils'

const KEY = 'desibel:v1'
type Weight = 'A' | 'Z'

function load(): { offset: number; weight: Weight } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (typeof v?.offset === 'number') return { offset: v.offset, weight: v.weight === 'Z' ? 'Z' : 'A' }
  } catch {
    // ignore
  }
  // Phone and laptop microphones clip somewhere around 90–110 dB SPL; 100 is a middle guess.
  return { offset: 100, weight: 'A' }
}

/** First-order high-pass (bilinear) as an IIRFilterNode. */
function highPass1(ctx: AudioContext, fc: number) {
  const k = Math.tan((Math.PI * fc) / ctx.sampleRate)
  const n = 1 / (1 + k)
  return ctx.createIIRFilter([n, -n], [1, (k - 1) / (k + 1)])
}

/** IEC 61672 A-weighting from its poles: 20.6 Hz ×2, 107.7 Hz, 737.9 Hz (high-pass) and 12194 Hz ×2 (low-pass), 0 dB at 1 kHz. */
function aWeighting(ctx: AudioContext): { input: AudioNode; output: AudioNode } {
  const hp20 = ctx.createBiquadFilter()
  hp20.type = 'highpass'
  hp20.frequency.value = 20.6
  hp20.Q.value = 0.5
  const hp107 = highPass1(ctx, 107.7)
  const hp737 = highPass1(ctx, 737.9)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = Math.min(12194, ctx.sampleRate / 2 - 100)
  lp.Q.value = 0.5
  const gain = ctx.createGain()
  const f = new Float32Array([1000])
  let mag = 1
  for (const node of [hp20, hp107, hp737, lp]) {
    const m = new Float32Array(1)
    const p = new Float32Array(1)
    node.getFrequencyResponse(f, m, p)
    mag *= m[0]
  }
  gain.gain.value = 1 / mag
  hp20.connect(hp107).connect(hp737).connect(lp).connect(gain)
  return { input: hp20, output: gain }
}

const REFERENCE: [number, string, string][] = [
  [30, 'Bisikan, kamar tidur malam', 'Whisper, bedroom at night'],
  [45, 'Rumah yang tenang, perpustakaan', 'Quiet home, library'],
  [60, 'Percakapan biasa', 'Normal conversation'],
  [70, 'Penyedot debu, kantor ramai', 'Vacuum cleaner, busy office'],
  [85, 'Lalu lintas padat. Batas aman 8 jam', 'Heavy traffic. 8-hour safe limit'],
  [100, 'Motor tanpa knalpot standar, klub malam', 'Loud motorbike, nightclub'],
  [110, 'Konser rock. Aman hanya beberapa menit', 'Rock concert. Safe for only minutes'],
]

/** Rough sound level from the microphone (uncalibrated: phones differ by several dB). */
export default function Desibel() {
  const t = useT()
  const [saved] = useState(load)
  const [offset, setOffset] = useState(saved.offset)
  const [weight, setWeight] = useState<Weight>(saved.weight)
  const [on, setOn] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState<number | null>(null)
  const [stats, setStats] = useState({ min: Infinity, max: -Infinity, leq: 0 })
  const canvas = useRef<HTMLCanvasElement>(null)
  const run = useRef<{ stop: () => void } | null>(null)
  useWakeLock(on)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ offset, weight }))
  }, [offset, weight])
  useEffect(() => () => run.current?.stop(), [])

  const resetRef = useRef(false)
  const offsetRef = useRef(offset)
  offsetRef.current = offset

  async function start() {
    setError('')
    let stream: MediaStream
    try {
      stream = await openMic()
    } catch (e) {
      setError(micError(e))
      return
    }
    const ctx = new AudioContext()
    const src = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 4096
    if (weight === 'A') {
      const a = aWeighting(ctx)
      src.connect(a.input)
      a.output.connect(analyser)
    } else src.connect(analyser)

    const buf = new Float32Array(analyser.fftSize)
    const history: number[] = []
    let energy = 0
    let count = 0
    let min = Infinity
    let max = -Infinity
    let fast: number | null = null
    let ticks = 0
    const id = window.setInterval(() => {
      analyser.getFloatTimeDomainData(buf)
      let sum = 0
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
      const rms = Math.sqrt(sum / buf.length)
      if (resetRef.current) {
        resetRef.current = false
        min = Infinity
        max = -Infinity
        energy = 0
        count = 0
      }
      const e = rms * rms
      // "Fast" time weighting (125 ms) on the energy, with a reading every 100 ms.
      fast = fast === null ? e : fast + (e - fast) * 0.55
      const level = (x: number) => Math.max(0, 10 * Math.log10(x || 1e-18) + offsetRef.current)
      const db = level(fast)
      // The first half second is the microphone opening (often digital silence): keep it out of the stats.
      if (++ticks <= 5) {
        setNow(db)
        return
      }
      energy += e
      count++
      min = Math.min(min, db)
      max = Math.max(max, db)
      history.push(db)
      if (history.length > 600) history.shift()
      setNow(db)
      setStats({ min, max, leq: Math.min(max, level(energy / count)) })
      draw(history)
    }, 100)

    run.current = {
      stop: () => {
        window.clearInterval(id)
        stream.getTracks().forEach((tr) => tr.stop())
        void ctx.close()
      },
    }
    setOn(true)
  }

  function stop() {
    run.current?.stop()
    run.current = null
    setOn(false)
  }

  function draw(history: number[]) {
    const c = canvas.current
    if (!c) return
    const w = (c.width = c.clientWidth * devicePixelRatio)
    const h = (c.height = c.clientHeight * devicePixelRatio)
    const g = c.getContext('2d')!
    g.clearRect(0, 0, w, h)
    const y = (db: number) => h - (Math.min(120, Math.max(20, db)) - 20) / 100 * h
    g.strokeStyle = 'rgba(127,127,127,0.25)'
    g.lineWidth = 1
    for (const db of [40, 60, 85, 100]) {
      g.beginPath()
      g.moveTo(0, y(db))
      g.lineTo(w, y(db))
      g.stroke()
    }
    const css = getComputedStyle(c)
    g.strokeStyle = css.getPropertyValue('--brand-2').trim() || '#a3e635'
    g.lineWidth = 2 * devicePixelRatio
    g.beginPath()
    history.forEach((db, i) => {
      const x = w - (history.length - 1 - i) * (w / 600)
      if (i) g.lineTo(x, y(db))
      else g.moveTo(x, y(db))
    })
    g.stroke()
  }

  const loud = (now ?? 0) >= 85
  const fmt = (v: number) => (isFinite(v) ? v.toFixed(0) : '–')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Pembobotan', 'Weighting')}
          value={weight}
          disabled={on}
          onChange={setWeight}
          options={[
            { value: 'A', label: t('dB(A), seperti telinga', 'dB(A), like the ear') },
            { value: 'Z', label: t('dB(Z), datar', 'dB(Z), flat') },
          ]}
        />
        {on ? (
          <Button variant="outline" onClick={stop}>
            <Square /> {t('Berhenti', 'Stop')}
          </Button>
        ) : (
          <Button onClick={() => void start()} className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
            <Mic /> {t('Mulai ukur', 'Start measuring')}
          </Button>
        )}
      </div>

      <div className={cn('rounded-xl border p-6 text-center transition-colors', loud && 'border-destructive/60 bg-destructive/10')} aria-live="off">
        <p className="text-6xl font-semibold tabular-nums">
          {now === null ? '–' : now.toFixed(0)}
          <span className="ml-1 text-2xl font-normal text-muted-foreground">dB{weight === 'A' ? '(A)' : ''}</span>
        </p>
        {loud && <p className="mt-1 text-sm font-medium text-destructive">{t('Keras. Di atas 85 dB berisiko untuk pendengaran bila lama.', 'Loud. Above 85 dB risks hearing damage over time.')}</p>}
        <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
          {[
            [t('Min', 'Min'), stats.min],
            [t('Rata-rata (Leq)', 'Average (Leq)'), count(stats)],
            [t('Maks', 'Max'), stats.max],
          ].map(([label, v]) => (
            <p key={label as string} className="rounded-lg border p-2">
              <span className="block text-xs text-muted-foreground">{label}</span>
              <span className="text-lg font-semibold tabular-nums">{fmt(v as number)}</span>
            </p>
          ))}
        </div>
        <canvas ref={canvas} className="mt-4 h-28 w-full" aria-hidden />
        {on && (
          <Button variant="ghost" size="sm" onClick={() => (resetRef.current = true)}>
            <RotateCcw /> {t('Ulang hitungan', 'Reset readings')}
          </Button>
        )}
      </div>

      <label className="block max-w-md space-y-1 text-xs font-medium text-muted-foreground">
        {t(`Kalibrasi: ${offset >= 100 ? '+' : ''}${offset - 100} dB`, `Calibration: ${offset >= 100 ? '+' : ''}${offset - 100} dB`)}
        <input type="range" min={70} max={130} value={offset} onChange={(e) => setOffset(Number(e.target.value))} className="w-full accent-[var(--brand-2)]" />
        <span className="block font-normal">
          {t(
            'Angka ini perkiraan. Mikrofon HP berbeda-beda dan menyaring suara, jadi selisih 5–10 dB biasa. Kalau ada alat ukur sungguhan, samakan angkanya dengan geser ini.',
            'This is an estimate. Phone microphones differ and filter sound, so 5–10 dB off is normal. If you have a real meter, match its reading with this slider.',
          )}
        </span>
      </label>

      <table className="w-full max-w-xl text-sm">
        <tbody className="divide-y">
          {REFERENCE.map(([db, id, en]) => (
            <tr key={db} className={cn(now !== null && Math.abs(now - db) < 7.5 && 'bg-brand-2/15 font-medium')}>
              <td className="w-16 py-1.5 tabular-nums">{db} dB</td>
              <td className="py-1.5">{t(id, en)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

const count = (s: { leq: number; min: number }) => (isFinite(s.min) ? s.leq : NaN)
