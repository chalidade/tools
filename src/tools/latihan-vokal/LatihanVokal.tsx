import { useEffect, useMemo, useRef, useState } from 'react'
import { Mic, Pause, Play, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { micError, openMic } from '@/lib/mic'
import { freqToMidi, midiToFreq, noteName } from '@/lib/music'
import { parseNotAngka, parseKey, tuneEvents } from '@/lib/not-angka'
import { detectPitch } from '@/tools/guitar-tuner/pitch'

type Mode = 'scale' | 'interval' | 'melody' | 'range'

interface Target {
  t: number
  d: number
  midi: number
}

const KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B♭']
const INTERVALS = [
  { s: 2, l: ['Sekonde (do–re)', 'Major 2nd (do–re)'] },
  { s: 4, l: ['Terts (do–mi)', 'Major 3rd (do–mi)'] },
  { s: 5, l: ['Kwart (do–fa)', '4th (do–fa)'] },
  { s: 7, l: ['Kwint (do–sol)', '5th (do–sol)'] },
  { s: 9, l: ['Sekst (do–la)', 'Major 6th (do–la)'] },
  { s: 12, l: ['Oktaf (do–do’)', 'Octave (do–do’)'] },
] as const

/** Typical comfortable ranges (MIDI), the usual choir classification. */
const VOICES = [
  { id: 'bass', l: ['Bas', 'Bass'], lo: 40, hi: 64 },
  { id: 'baritone', l: ['Bariton', 'Baritone'], lo: 45, hi: 69 },
  { id: 'tenor', l: ['Tenor', 'Tenor'], lo: 48, hi: 72 },
  { id: 'alto', l: ['Alto', 'Alto'], lo: 53, hi: 77 },
  { id: 'mezzo', l: ['Mezzo-sopran', 'Mezzo-soprano'], lo: 57, hi: 81 },
  { id: 'soprano', l: ['Sopran', 'Soprano'], lo: 60, hi: 84 },
]

const WINDOW = 8 // seconds shown on the graph
const LEAD = 0.3 // playhead at 30% of the width

export default function LatihanVokal() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('scale')
  const [key, setKey] = useState(0)
  const [low, setLow] = useState(true)
  const [bpm, setBpm] = useState(70)
  const [interval, setInterval_] = useState(7)
  const [melody, setMelody] = useState('1 2 3 4 | 5 - 5 - | 6 5 4 3 | 2 - 1 -')
  const [guide, setGuide] = useState(true)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState<{ midi: number; cents: number } | null>(null)
  const [score, setScore] = useState<{ pct: number; cents: number } | null>(null)
  const [range, setRange] = useState<{ lo: number; hi: number } | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const session = useRef<{ ctx: AudioContext; stream: MediaStream; raf: number; start: number; oscs: OscillatorNode[] } | null>(null)
  const sung = useRef<{ t: number; midi: number }[]>([])
  const rangeRef = useRef<{ lo: number; hi: number; cand: number; since: number } | null>(null)

  const do0 = 60 + key - (low ? 12 : 0)

  const targets: Target[] = useMemo(() => {
    const beat = 60 / bpm
    if (mode === 'scale') {
      const steps = [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0]
      return steps.map((s, i) => ({ t: 1 + i * beat, d: beat * 0.95, midi: do0 + s }))
    }
    if (mode === 'interval') {
      const out: Target[] = []
      for (let r = 0; r < 3; r++) {
        const at = 1 + r * beat * 4
        out.push({ t: at, d: beat * 1.9, midi: do0 }, { t: at + beat * 2, d: beat * 1.9, midi: do0 + interval })
      }
      return out
    }
    if (mode === 'melody') {
      const tune = parseNotAngka(melody, key)
      return tuneEvents(tune, bpm)
        .filter((e) => e.midi !== null)
        .map((e) => ({ t: 1 + e.t, d: e.d * 0.95, midi: e.midi! - (low ? 12 : 0) }))
    }
    return []
  }, [mode, bpm, do0, interval, melody, key, low])

  const end = targets.length ? targets[targets.length - 1].t + targets[targets.length - 1].d + 0.8 : Infinity

  function draw(elapsed: number) {
    const c = canvas.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const w = c.clientWidth
    const h = c.clientHeight
    if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr)
    if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr)
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    const mids = targets.length ? targets.map((x) => x.midi) : sung.current.slice(-60).map((s) => s.midi)
    const centre = mids.length ? (Math.min(...mids) + Math.max(...mids)) / 2 : do0 + 6
    const span = Math.max(16, (mids.length ? Math.max(...mids) - Math.min(...mids) : 0) + 8)
    const y = (m: number) => h / 2 - ((m - centre) / span) * h
    const x = (tt: number) => (tt - elapsed) * (w / WINDOW) + w * LEAD
    // Note lines.
    g.font = '10px system-ui'
    for (let m = Math.ceil(centre - span / 2); m <= centre + span / 2; m++) {
      const natural = ![1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)
      g.fillStyle = natural ? 'rgba(127,127,127,.18)' : 'rgba(127,127,127,.07)'
      g.fillRect(0, y(m), w, 1)
      if (natural) {
        g.fillStyle = 'rgba(127,127,127,.7)'
        g.fillText(noteName(m), 4, y(m) - 2)
      }
    }
    for (const tg of targets) {
      g.fillStyle = 'rgba(163,230,53,.35)'
      g.fillRect(x(tg.t), y(tg.midi) - h / span / 2, (tg.d * w) / WINDOW, h / span)
    }
    g.strokeStyle = '#38bdf8'
    g.lineWidth = 3
    g.beginPath()
    let prev: { t: number; midi: number } | null = null
    for (const s of sung.current) {
      if (s.t < elapsed - WINDOW) continue
      if (prev && s.t - prev.t < 0.12) g.lineTo(x(s.t), y(s.midi))
      else g.moveTo(x(s.t), y(s.midi))
      prev = s
    }
    g.stroke()
    g.fillStyle = 'rgba(239,68,68,.8)'
    g.fillRect(w * LEAD, 0, 1.5, h)
  }

  function scoreOf() {
    let hits = 0
    let total = 0
    let centsSum = 0
    for (const tg of targets) {
      const inside = sung.current.filter((s) => s.t >= tg.t + 0.1 && s.t <= tg.t + tg.d)
      for (const s of inside) {
        const c = Math.abs((s.midi - tg.midi) * 100)
        total++
        centsSum += c
        if (c <= 50) hits++
      }
    }
    return total ? { pct: Math.round((hits / total) * 100), cents: Math.round(centsSum / total) } : { pct: 0, cents: 0 }
  }

  async function start() {
    setError('')
    setScore(null)
    try {
      const stream = await openMic()
      const ctx = new AudioContext()
      const src = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      src.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      sung.current = []
      rangeRef.current = mode === 'range' ? { lo: Infinity, hi: -Infinity, cand: 0, since: 0 } : null
      const oscs: OscillatorNode[] = []
      const t0 = ctx.currentTime + 0.1
      if (guide) {
        const out = ctx.createGain()
        out.gain.value = 0.12
        out.connect(ctx.destination)
        for (const tg of targets) {
          const o = ctx.createOscillator()
          o.type = 'triangle'
          o.frequency.value = midiToFreq(tg.midi)
          const g = ctx.createGain()
          g.gain.setValueAtTime(0, t0 + tg.t)
          g.gain.linearRampToValueAtTime(1, t0 + tg.t + 0.03)
          g.gain.setValueAtTime(1, t0 + tg.t + tg.d - 0.05)
          g.gain.linearRampToValueAtTime(0, t0 + tg.t + tg.d)
          o.connect(g).connect(out)
          o.start(t0 + tg.t)
          o.stop(t0 + tg.t + tg.d + 0.05)
          oscs.push(o)
        }
      }
      const s = { ctx, stream, raf: 0, start: t0, oscs }
      session.current = s
      const loop = () => {
        s.raf = requestAnimationFrame(loop)
        const elapsed = ctx.currentTime - t0
        analyser.getFloatTimeDomainData(buf)
        const p = detectPitch(buf, ctx.sampleRate, 60, 1300)
        if (p && p.clarity > 0.88) {
          const m = freqToMidi(p.freq)
          sung.current.push({ t: elapsed, midi: m })
          if (sung.current.length > 4000) sung.current.splice(0, 1000)
          const near = Math.round(m)
          setNow({ midi: near, cents: Math.round((m - near) * 100) })
          const r = rangeRef.current
          if (r) {
            // A note counts once it is held steady for 0.4 s.
            if (Math.abs(m - r.cand) > 0.6) {
              r.cand = m
              r.since = elapsed
            } else if (elapsed - r.since > 0.4) {
              r.lo = Math.min(r.lo, Math.round(r.cand))
              r.hi = Math.max(r.hi, Math.round(r.cand))
              setRange({ lo: r.lo, hi: r.hi })
            }
          }
        } else setNow(null)
        draw(elapsed)
        if (mode !== 'range' && elapsed > end) stop(true)
      }
      loop()
      setRunning(true)
    } catch (e) {
      setError(micError(e))
    }
  }

  function stop(finished = false) {
    const s = session.current
    if (!s) return
    session.current = null
    cancelAnimationFrame(s.raf)
    s.oscs.forEach((o) => {
      try {
        o.stop()
      } catch {
        /* done */
      }
    })
    s.stream.getTracks().forEach((tr) => tr.stop())
    void s.ctx.close()
    setRunning(false)
    setNow(null)
    if (finished || targets.length) setScore(scoreOf())
  }
  useEffect(() => () => stop(), []) // eslint-disable-line react-hooks/exhaustive-deps

  const voice = range && range.hi > range.lo ? [...VOICES].sort((a, b) => Math.abs((a.lo + a.hi) / 2 - (range.lo + range.hi) / 2) - Math.abs((b.lo + b.hi) / 2 - (range.lo + range.hi) / 2))[0] : null
  const lang = t('id', 'en')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Latihan', 'Exercise')}
          value={mode}
          onChange={(m) => {
            stop()
            setMode(m)
            setScore(null)
          }}
          options={[
            { value: 'scale', label: t('Tangga nada', 'Scale') },
            { value: 'interval', label: t('Interval', 'Interval') },
            { value: 'melody', label: t('Melodi not angka', 'Melody') },
            { value: 'range', label: t('Tes jangkauan', 'Range test') },
          ]}
        />
        {mode !== 'range' && (
          <>
            <label className="space-y-1">
              <span className="block text-xs font-medium text-muted-foreground">do =</span>
              <select value={key} onChange={(e) => setKey(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm">
                {KEYS.map((k) => (
                  <option key={k} value={parseKey(k.replace('♭', 'b'))!}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
            <Segmented
              label={t('Suara', 'Voice')}
              value={low ? 'low' : 'high'}
              onChange={(v) => setLow(v === 'low')}
              options={[
                { value: 'low', label: t('Rendah (pria)', 'Low (male)') },
                { value: 'high', label: t('Tinggi (wanita/anak)', 'High (female/child)') },
              ]}
            />
            <label className="space-y-1">
              <span className="block text-xs font-medium text-muted-foreground">BPM</span>
              <input type="number" min={40} max={160} value={bpm} onChange={(e) => setBpm(Math.min(160, Math.max(40, Number(e.target.value) || 70)))} className="h-9 w-20 rounded-xl border bg-background px-2 text-sm" />
            </label>
          </>
        )}
        {mode === 'interval' && (
          <label className="space-y-1">
            <span className="block text-xs font-medium text-muted-foreground">{t('Interval', 'Interval')}</span>
            <select value={interval} onChange={(e) => setInterval_(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm">
              {INTERVALS.map((i) => (
                <option key={i.s} value={i.s}>
                  {lang === 'en' ? i.l[1] : i.l[0]}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {mode === 'melody' && (
        <div className="space-y-1">
          <textarea value={melody} onChange={(e) => setMelody(e.target.value)} rows={2} spellCheck={false} className="w-full rounded-xl border bg-background p-3 font-mono text-sm" />
          <p className="text-xs text-muted-foreground">{t("Not angka: 1–7, - tambah ketukan, ' oktaf atas, , oktaf bawah, _ setengah ketukan.", "Numbered notation: 1–7, - adds a beat, ' octave up, , octave down, _ half a beat.")}</p>
        </div>
      )}

      <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => (running ? stop() : void start())} className="min-w-32">
            {running ? <Pause /> : mode === 'range' ? <Mic /> : <Play />} {running ? t('Berhenti', 'Stop') : t('Mulai', 'Start')}
          </Button>
          {mode !== 'range' && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} />
              {t('Bunyikan nada target', 'Play the target notes')}
            </label>
          )}
          {mode === 'range' && range && (
            <Button variant="ghost" onClick={() => setRange(null)}>
              <RotateCcw /> {t('Ulang', 'Reset')}
            </Button>
          )}
          <div className="ml-auto text-right">
            <p className="text-3xl font-bold tabular-nums">{now ? noteName(now.midi) : '–'}</p>
            <p className={cn('text-xs tabular-nums', now && Math.abs(now.cents) <= 15 ? 'text-green-600' : 'text-muted-foreground')}>
              {now ? `${now.cents > 0 ? '+' : ''}${now.cents} ${t('sen', 'cents')}` : t('belum ada suara', 'no voice yet')}
            </p>
          </div>
        </div>
        <canvas ref={canvas} className="h-64 w-full rounded-2xl bg-muted/40 sm:h-80" />
        {score && mode !== 'range' && (
          <p className="text-lg">
            {t('Ketepatan', 'Accuracy')}: <b>{score.pct}%</b> {t('nada dalam ±50 sen', 'of the time within ±50 cents')} · {t('rata-rata meleset', 'average error')} <b>{score.cents}</b> {t('sen', 'cents')}
          </p>
        )}
        {mode === 'range' && (
          <div className="text-sm">
            <p className="text-muted-foreground">
              {t(
                'Nyanyikan "aaa" dari nada paling rendah yang nyaman, turun pelan, lalu naik sampai nada tertinggi. Tiap nada dihitung setelah ditahan stabil ±0,4 detik.',
                'Sing "aaa" from your lowest comfortable note, slide down slowly, then up to your highest. A note counts once held steady for ~0.4 s.',
              )}
            </p>
            {range && range.hi >= range.lo && (
              <p className="mt-2 text-lg">
                {t('Jangkauan', 'Range')}: <b>{noteName(range.lo)}</b> – <b>{noteName(range.hi)}</b> ({range.hi - range.lo} {t('semitone', 'semitones')})
                {voice && range.hi - range.lo >= 7 && (
                  <>
                    {' '}
                    · {t('paling dekat dengan', 'closest to')} <b>{lang === 'en' ? voice.l[1] : voice.l[0]}</b>
                  </>
                )}
              </p>
            )}
          </div>
        )}
        {error && <ErrorNote message={error} />}
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Kotak hijau = nada target, garis biru = nada suaramu, dideteksi di perangkat dengan metode yang sama seperti Stem Gitar. 100 sen = satu semitone; di bawah ±20 sen umumnya terdengar pas. Jenis suara dari tes jangkauan hanya perkiraan kasar: pelatih vokal juga melihat warna suara dan nada yang nyaman, bukan hanya batasnya. Pakai headphone kalau nada target dibunyikan, supaya mikrofon tidak menangkapnya.',
          'Green boxes = target notes, blue line = your voice, detected on your device with the same method as the Guitar Tuner. 100 cents = one semitone; within ±20 cents usually sounds in tune. The voice type from the range test is only a rough guess: a voice teacher also listens to tone and the comfortable range, not just the extremes. Use headphones when the target notes play, so the mic does not pick them up.',
        )}
      </p>
    </div>
  )
}
