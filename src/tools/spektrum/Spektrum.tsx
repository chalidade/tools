import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, FolderOpen, Mic, Pause, Play, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { micError, openMic } from '@/lib/mic'
import { freqToMidi, noteName } from '@/lib/music'

type Tab = 'analyze' | 'generate'
type Wave = OscillatorType | 'white' | 'pink'
type Channel = 'both' | 'left' | 'right' | 'phase'

const F_MIN = 20
const F_MAX = 20000
const xOfFreq = (f: number, w: number) => (Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)) * w
const freqOfSlider = (v: number) => F_MIN * (F_MAX / F_MIN) ** v
const sliderOfFreq = (f: number) => Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)

/** Viridis-like colour ramp for the spectrogram. */
function heat(v: number) {
  const stops = [
    [13, 8, 135],
    [126, 3, 168],
    [204, 71, 120],
    [248, 149, 64],
    [240, 249, 33],
  ]
  const x = Math.max(0, Math.min(0.9999, v)) * (stops.length - 1)
  const i = Math.floor(x)
  const f = x - i
  const a = stops[i]
  const b = stops[i + 1]
  return `rgb(${a[0] + (b[0] - a[0]) * f | 0},${a[1] + (b[1] - a[1]) * f | 0},${a[2] + (b[2] - a[2]) * f | 0})`
}

function Analyzer() {
  const t = useT()
  const [source, setSource] = useState<'mic' | 'file' | null>(null)
  const [peak, setPeak] = useState<{ f: number; db: number } | null>(null)
  const [error, setError] = useState('')
  const [hold, setHold] = useState(false)
  const spec = useRef<HTMLCanvasElement>(null)
  const gram = useRef<HTMLCanvasElement>(null)
  const audioEl = useRef<HTMLAudioElement>(null)
  const fileUrl = useRef('')
  const run = useRef<{ ctx: AudioContext; stop: () => void } | null>(null)
  const holdRef = useRef(hold)
  holdRef.current = hold

  function stop() {
    run.current?.stop()
    run.current = null
    setSource(null)
    setPeak(null)
  }
  useEffect(() => () => stop(), [])

  function attach(ctx: AudioContext, node: AudioNode, cleanup: () => void, kind: 'mic' | 'file') {
    const an = ctx.createAnalyser()
    an.fftSize = 8192
    an.smoothingTimeConstant = 0.6
    node.connect(an)
    const bins = new Float32Array(an.frequencyBinCount)
    const maxHold = new Float32Array(an.frequencyBinCount).fill(-200)
    let raf = 0
    let lastPeak = 0
    const draw = () => {
      raf = requestAnimationFrame(draw)
      an.getFloatFrequencyData(bins)
      const rate = ctx.sampleRate
      // Spectrum line.
      const c = spec.current
      if (c) {
        const dpr = window.devicePixelRatio || 1
        const w = c.clientWidth
        const h = c.clientHeight
        if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr)
        if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr)
        const g = c.getContext('2d')!
        g.setTransform(dpr, 0, 0, dpr, 0, 0)
        g.clearRect(0, 0, w, h)
        g.font = '10px system-ui'
        g.fillStyle = 'rgba(127,127,127,.8)'
        for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
          const x = xOfFreq(f, w)
          g.fillRect(x, 0, 1, h)
          g.fillText(f >= 1000 ? `${f / 1000}k` : String(f), x + 2, h - 3)
        }
        for (const db of [-20, -40, -60, -80]) {
          const y = (-db / 100) * h
          g.fillRect(0, y, w, 0.5)
          g.fillText(`${db} dB`, 2, y - 2)
        }
        const y = (db: number) => Math.min(h, (-db / 100) * h)
        g.beginPath()
        g.strokeStyle = '#a3e635'
        g.lineWidth = 2
        let started = false
        for (let i = 1; i < bins.length; i++) {
          const f = (i * rate) / an.fftSize
          if (f < F_MIN || f > F_MAX) continue
          if (holdRef.current) maxHold[i] = Math.max(maxHold[i], bins[i])
          const x = xOfFreq(f, w)
          if (!started) {
            g.moveTo(x, y(bins[i]))
            started = true
          } else g.lineTo(x, y(bins[i]))
        }
        g.stroke()
        if (holdRef.current) {
          g.beginPath()
          g.strokeStyle = 'rgba(248,113,113,.8)'
          g.lineWidth = 1
          for (let i = 1; i < bins.length; i++) {
            const f = (i * rate) / an.fftSize
            if (f < F_MIN || f > F_MAX) continue
            g.lineTo(xOfFreq(f, w), y(maxHold[i]))
          }
          g.stroke()
        } else maxHold.fill(-200)
      }
      // Spectrogram: shift left one pixel, draw the newest column on the right.
      const s = gram.current
      if (s) {
        const w = s.width
        const h = s.height
        const g = s.getContext('2d')!
        g.drawImage(s, -1, 0)
        for (let py = 0; py < h; py++) {
          const f = F_MIN * (F_MAX / F_MIN) ** (1 - py / h)
          const i = Math.round((f * an.fftSize) / rate)
          g.fillStyle = heat((bins[i] + 100) / 80)
          g.fillRect(w - 1, py, 1, 1)
        }
      }
      // Dominant frequency (with parabolic interpolation), a few times a second.
      const now = performance.now()
      if (now - lastPeak > 150) {
        lastPeak = now
        let best = -1
        for (let i = 2; i < bins.length - 1; i++) if (best < 0 || bins[i] > bins[best]) best = i
        if (best > 0 && bins[best] > -75) {
          const [a, b, c2] = [bins[best - 1], bins[best], bins[best + 1]]
          const d = (0.5 * (a - c2)) / (a - 2 * b + c2 || 1)
          setPeak({ f: ((best + d) * rate) / an.fftSize, db: b })
        } else setPeak(null)
      }
    }
    draw()
    run.current = {
      ctx,
      stop: () => {
        cancelAnimationFrame(raf)
        cleanup()
        void ctx.close()
      },
    }
    setSource(kind)
  }

  async function startMic() {
    stop()
    setError('')
    try {
      const stream = await openMic()
      const ctx = new AudioContext()
      attach(ctx, ctx.createMediaStreamSource(stream), () => stream.getTracks().forEach((tr) => tr.stop()), 'mic')
    } catch (e) {
      setError(micError(e))
    }
  }

  function startFile(file: File) {
    stop()
    setError('')
    const el = audioEl.current!
    if (fileUrl.current) URL.revokeObjectURL(fileUrl.current)
    fileUrl.current = URL.createObjectURL(file)
    el.src = fileUrl.current
    const ctx = new AudioContext()
    // A media element can be wrapped only once per context; a fresh context each time keeps it simple.
    const node = ctx.createMediaElementSource(el)
    node.connect(ctx.destination)
    attach(ctx, node, () => el.pause(), 'file')
    void el.play()
  }

  const midi = peak ? freqToMidi(peak.f) : 0
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant={source === 'mic' ? 'default' : 'outline'} onClick={() => (source === 'mic' ? stop() : void startMic())}>
          {source === 'mic' ? <Square /> : <Mic />} {source === 'mic' ? t('Berhenti', 'Stop') : t('Dari mikrofon', 'From the mic')}
        </Button>
        <label className={cn('inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm', source === 'file' && 'bg-primary text-primary-foreground')}>
          <FolderOpen className="size-4" /> {t('Dari file', 'From a file')}
          <input
            type="file"
            accept="audio/*,video/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) startFile(f)
            }}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={hold} onChange={(e) => setHold(e.target.checked)} />
          {t('Tahan puncak', 'Peak hold')}
        </label>
        <div className="ml-auto text-right">
          <p className="text-2xl font-bold tabular-nums">{peak ? `${peak.f < 1000 ? peak.f.toFixed(1) : (peak.f / 1000).toFixed(2) + 'k'} Hz` : '–'}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {peak ? `${noteName(Math.round(midi))} ${Math.round((midi - Math.round(midi)) * 100) >= 0 ? '+' : ''}${Math.round((midi - Math.round(midi)) * 100)} ${t('sen', 'cents')} · ${peak.db.toFixed(0)} dB` : t('nada dominan', 'dominant pitch')}
          </p>
        </div>
      </div>
      <audio ref={audioEl} controls className={cn('w-full', source !== 'file' && 'hidden')} />
      <canvas ref={spec} className="h-56 w-full rounded-2xl bg-zinc-950 text-white" />
      <canvas ref={gram} width={800} height={256} className="h-48 w-full rounded-2xl bg-zinc-950 [image-rendering:pixelated]" />
      {error && <ErrorNote message={error} />}
    </div>
  )
}

function Generator() {
  const t = useT()
  const [wave, setWave] = useState<Wave>('sine')
  const [freq, setFreq] = useState(440)
  const [vol, setVol] = useState(0.1)
  const [channel, setChannel] = useState<Channel>('both')
  const [sweep, setSweep] = useState({ from: 20, to: 20000, seconds: 10 })
  const [on, setOn] = useState<'tone' | 'sweep' | null>(null)
  const g = useRef<{ ctx: AudioContext; osc?: OscillatorNode; src?: AudioBufferSourceNode; gain: GainNode; l: GainNode; r: GainNode; timer?: number } | null>(null)

  function stop() {
    const s = g.current
    if (!s) return
    g.current = null
    clearTimeout(s.timer)
    s.gain.gain.setTargetAtTime(0, s.ctx.currentTime, 0.02)
    window.setTimeout(() => void s.ctx.close(), 150)
    setOn(null)
  }
  useEffect(() => () => stop(), [])

  function routing(ch: Channel, l: GainNode, r: GainNode) {
    l.gain.value = ch === 'right' ? 0 : 1
    // Phase test: the right side is inverted; bass should sound thin and vague if the speakers are in phase.
    r.gain.value = ch === 'left' ? 0 : ch === 'phase' ? -1 : 1
  }

  function start(kind: 'tone' | 'sweep') {
    stop()
    const ctx = new AudioContext()
    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.02)
    const merger = ctx.createChannelMerger(2)
    const l = ctx.createGain()
    const r = ctx.createGain()
    gain.connect(l).connect(merger, 0, 0)
    gain.connect(r).connect(merger, 0, 1)
    merger.connect(ctx.destination)
    routing(channel, l, r)
    const s: NonNullable<typeof g.current> = { ctx, gain, l, r }
    if (wave === 'white' || wave === 'pink') {
      const len = ctx.sampleRate * 4
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = buf.getChannelData(0)
      // Pink: Paul Kellet's filter on white noise (−3 dB per octave).
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        if (wave === 'white') d[i] = w * 0.5
        else {
          b0 = 0.99886 * b0 + w * 0.0555179
          b1 = 0.99332 * b1 + w * 0.0750759
          b2 = 0.969 * b2 + w * 0.153852
          b3 = 0.8665 * b3 + w * 0.3104856
          b4 = 0.55 * b4 + w * 0.5329522
          b5 = -0.7616 * b5 - w * 0.016898
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
          b6 = w * 0.115926
        }
      }
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.loop = true
      src.connect(gain)
      src.start()
      s.src = src
    } else {
      const osc = ctx.createOscillator()
      osc.type = wave
      const now = ctx.currentTime
      if (kind === 'sweep') {
        osc.frequency.setValueAtTime(sweep.from, now)
        osc.frequency.exponentialRampToValueAtTime(sweep.to, now + sweep.seconds)
        s.timer = window.setTimeout(stop, sweep.seconds * 1000 + 100)
      } else osc.frequency.value = freq
      osc.connect(gain)
      osc.start()
      s.osc = osc
    }
    g.current = s
    setOn(kind)
  }

  useEffect(() => {
    const s = g.current
    if (s?.osc && on === 'tone') s.osc.frequency.setTargetAtTime(freq, s.ctx.currentTime, 0.01)
  }, [freq, on])
  useEffect(() => {
    const s = g.current
    if (s) s.gain.gain.setTargetAtTime(vol, s.ctx.currentTime, 0.02)
  }, [vol])
  useEffect(() => {
    const s = g.current
    if (s) routing(channel, s.l, s.r)
  }, [channel])

  const noise = wave === 'white' || wave === 'pink'
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
        {t(
          'Mulai dengan volume perangkat kecil, terutama dengan headphone. Nada tinggi dan sapuan sampai 20 kHz bisa merusak tweeter atau pendengaran bila terlalu keras.',
          'Start with your device volume low, especially on headphones. High tones and sweeps up to 20 kHz can damage tweeters or hearing if too loud.',
        )}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Bentuk gelombang', 'Waveform')}
          value={wave}
          onChange={(w) => {
            stop()
            setWave(w)
          }}
          options={[
            { value: 'sine', label: t('Sinus', 'Sine') },
            { value: 'square', label: t('Kotak', 'Square') },
            { value: 'sawtooth', label: t('Gergaji', 'Saw') },
            { value: 'triangle', label: t('Segitiga', 'Triangle') },
            { value: 'white', label: 'White noise' },
            { value: 'pink', label: 'Pink noise' },
          ]}
        />
        <Segmented
          label={t('Speaker', 'Speaker')}
          value={channel}
          onChange={setChannel}
          options={[
            { value: 'both', label: t('Keduanya', 'Both') },
            { value: 'left', label: t('Kiri', 'Left') },
            { value: 'right', label: t('Kanan', 'Right') },
            { value: 'phase', label: t('Tes fase', 'Phase test') },
          ]}
        />
      </div>
      {!noise && (
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <input type="range" min={0} max={1} step={0.001} value={sliderOfFreq(freq)} onChange={(e) => setFreq(Math.round(freqOfSlider(Number(e.target.value)) * 10) / 10)} className="flex-1 accent-[var(--brand-2)]" />
            <input type="number" min={F_MIN} max={F_MAX} value={freq} onChange={(e) => setFreq(Math.min(F_MAX, Math.max(F_MIN, Number(e.target.value) || 440)))} className="h-9 w-24 rounded-xl border bg-background px-2 text-sm tabular-nums" />
            <span className="w-16 text-sm text-muted-foreground">Hz · {noteName(Math.round(freqToMidi(freq)))}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {[50, 100, 440, 1000, 4000, 10000, 15000].map((f) => (
              <button key={f} type="button" onClick={() => setFreq(f)} className="rounded-md border px-2 py-0.5 text-xs">
                {f >= 1000 ? `${f / 1000}k` : f}
              </button>
            ))}
          </div>
        </div>
      )}
      <label className="flex items-center gap-3 text-sm">
        {t('Volume', 'Volume')}
        <input type="range" min={0} max={0.6} step={0.01} value={vol} onChange={(e) => setVol(Number(e.target.value))} className="w-48 accent-[var(--brand-2)]" />
        <span className="tabular-nums">{Math.round((vol / 0.6) * 100)}%</span>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => (on === 'tone' ? stop() : start('tone'))}>
          {on === 'tone' ? <Pause /> : <Play />} {on === 'tone' ? t('Berhenti', 'Stop') : noise ? t('Putar noise', 'Play noise') : t('Putar nada', 'Play tone')}
        </Button>
        {!noise && (
          <>
            <span className="ml-2 text-sm text-muted-foreground">{t('Sapuan', 'Sweep')}</span>
            <input type="number" value={sweep.from} min={F_MIN} max={F_MAX} onChange={(e) => setSweep((s) => ({ ...s, from: Math.max(F_MIN, Number(e.target.value) || 20) }))} className="h-9 w-20 rounded-xl border bg-background px-2 text-sm" />
            →
            <input type="number" value={sweep.to} min={F_MIN} max={F_MAX} onChange={(e) => setSweep((s) => ({ ...s, to: Math.min(F_MAX, Number(e.target.value) || 20000) }))} className="h-9 w-20 rounded-xl border bg-background px-2 text-sm" />
            Hz,
            <input type="number" value={sweep.seconds} min={1} max={120} onChange={(e) => setSweep((s) => ({ ...s, seconds: Math.min(120, Math.max(1, Number(e.target.value) || 10)) }))} className="h-9 w-16 rounded-xl border bg-background px-2 text-sm" />
            {t('detik', 's')}
            <Button variant="outline" onClick={() => (on === 'sweep' ? stop() : start('sweep'))}>
              {on === 'sweep' ? <Square /> : <Play />} {t('Sapu', 'Sweep')}
            </Button>
          </>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {t(
          'Tes fase: sisi kanan dibalik. Bila kabel speaker benar, nada rendah (mis. 80 Hz) di mode ini terdengar lebih tipis dan "tidak jelas arahnya" dibanding mode Keduanya. Kalau malah lebih tebal, salah satu speaker terpasang terbalik (+/−).',
          'Phase test: the right side is inverted. With correct speaker wiring, a low tone (e.g. 80 Hz) sounds thinner and "directionless" in this mode than in Both. If it sounds fuller instead, one speaker is wired the wrong way round (+/−).',
        )}
      </p>
    </div>
  )
}

export default function Spektrum() {
  const t = useT()
  const [tab, setTab] = useState<Tab>('analyze')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Mode', 'Mode')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'analyze', label: t('Spektrum & spektrogram', 'Spectrum & spectrogram') },
          { value: 'generate', label: t('Generator nada', 'Tone generator') },
        ]}
      />
      <div className="rounded-3xl border bg-card p-4 shadow-xs sm:p-6">{tab === 'analyze' ? <Analyzer /> : <Generator />}</div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Spektrum menunjukkan seberapa keras tiap frekuensi (skala log 20 Hz–20 kHz); spektrogram menggambar riwayatnya (makin terang makin keras). Berguna untuk mencari dengung, frekuensi feedback, nada dominan, atau mengecek rentang speaker dan pendengaran. Mikrofon HP biasanya memotong di bawah ±80 Hz dan di atas ±16 kHz, jadi hasil di ujung-ujung itu tidak akurat. Semua di perangkat.',
          'The spectrum shows how loud each frequency is (log scale, 20 Hz–20 kHz); the spectrogram draws its history (brighter = louder). Handy for finding hum, feedback frequencies, the dominant pitch, or checking a speaker’s or your hearing’s range. Phone mics usually roll off below ~80 Hz and above ~16 kHz, so readings at the extremes are not accurate. Everything runs on your device.',
        )}
      </p>
    </div>
  )
}
