import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { FolderOpen, Loader2, Lock, Pause, Play, Repeat } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { MixRecorder } from '@/components/tool/MixRecorder'
import { useT } from '@/lib/i18n'
import { noteLetter } from '@/lib/music'
import { formatTime } from '@/lib/media'
import { camelot } from '@/tools/bpm-key/analyze'
import { Mixer, analysisInput, analyzeInWorker, beatOffset, type Deck } from './engine'

const RANGES = [8, 16, 50] as const
const LOOPS = [0.5, 1, 2, 4, 8]

function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  vertical,
  className,
  onDoubleClick,
}: {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  vertical?: boolean
  className?: string
  onDoubleClick?: () => void
}) {
  return (
    <label className={cn('flex items-center gap-1 text-[11px] text-muted-foreground', vertical ? 'flex-col' : '', className)} onDoubleClick={onDoubleClick}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn('accent-[var(--brand-2)]', vertical ? 'h-24 w-6 [writing-mode:vertical-lr] [direction:rtl]' : 'w-full')}
      />
      <span className="whitespace-nowrap">{label}</span>
    </label>
  )
}

function drawWave(canvas: HTMLCanvasElement | null, deck: Deck, zoomSeconds: number, color: string) {
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr)
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr)
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  if (!deck.buffer) return
  const pos = deck.position
  const pps = 100 // peaks per second
  const from = pos - zoomSeconds / 2
  const style = getComputedStyle(canvas)
  if (deck.loop) {
    g.fillStyle = 'rgba(250,204,21,.18)'
    const x0 = ((deck.loop.start - from) / zoomSeconds) * w
    const x1 = ((deck.loop.end - from) / zoomSeconds) * w
    g.fillRect(x0, 0, x1 - x0, h)
  }
  // Beat grid.
  if (deck.grid) {
    const beat = 60 / deck.grid.bpm
    const first = Math.ceil((from - deck.grid.offset) / beat)
    for (let k = first; ; k++) {
      const tt = deck.grid.offset + k * beat
      if (tt > from + zoomSeconds) break
      const x = ((tt - from) / zoomSeconds) * w
      g.fillStyle = k % 4 === 0 ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.15)'
      g.fillRect(x, 0, 1, h)
    }
  }
  g.fillStyle = color
  const step = zoomSeconds / w
  for (let x = 0; x < w; x++) {
    const tt = from + x * step
    if (tt < 0 || tt > deck.duration) continue
    const v = deck.peaks[Math.floor(tt * pps)] ?? 0
    const y = v * h * 0.48
    g.fillRect(x, h / 2 - y, 1, y * 2)
  }
  for (const c of [deck.cue, ...deck.hotCues]) {
    if (c === null) continue
    const x = ((c - from) / zoomSeconds) * w
    g.fillStyle = c === deck.cue ? '#f97316' : '#38bdf8'
    g.fillRect(x - 1, 0, 2, h)
  }
  g.fillStyle = style.color || '#fff'
  g.fillRect(w / 2 - 1, 0, 2, h)
}

function drawOverview(canvas: HTMLCanvasElement | null, deck: Deck, color: string) {
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr)
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr)
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  if (!deck.buffer) return
  const n = deck.peaks.length
  const px = deck.position / deck.duration
  for (let x = 0; x < w; x++) {
    const a = Math.floor((x / w) * n)
    const b = Math.floor(((x + 1) / w) * n)
    let m = 0
    for (let i = a; i < b; i++) m = Math.max(m, deck.peaks[i])
    g.fillStyle = x / w < px ? 'rgba(127,127,127,.6)' : color
    g.fillRect(x, h / 2 - (m * h) / 2, 1, m * h)
  }
  g.fillStyle = '#ef4444'
  g.fillRect(px * w - 1, 0, 2, h)
}

function DeckPanel({ deck, other, side, color, full }: { deck: Deck; other: Deck; side: 'A' | 'B'; color: string; full: boolean }) {
  const t = useT()
  const [, redraw] = useReducer((x: number) => x + 1, 0)
  const [range, setRange] = useState<(typeof RANGES)[number]>(8)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [clearing, setClearing] = useState(false)
  const wave = useRef<HTMLCanvasElement>(null)
  const over = useRef<HTMLCanvasElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    deck.onChange = redraw
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      drawWave(wave.current, deck, 6, color)
      drawOverview(over.current, deck, color)
      if (timeRef.current) timeRef.current.textContent = `${formatTime(deck.position).replace(/\.\d+$/, '')} / -${formatTime(Math.max(0, deck.duration - deck.position)).replace(/\.\d+$/, '')}`
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [deck, color])

  async function open(file: File) {
    setError('')
    setBusy(t('Membuka lagu…', 'Opening the song…'))
    try {
      const buf = await deck.ctx.decodeAudioData(await file.arrayBuffer())
      deck.load(file.name.replace(/\.[^.]+$/, ''), buf)
      setBusy(t('Menghitung BPM…', 'Finding the BPM…'))
      const mono = await analysisInput(buf)
      const copy = mono.slice()
      const a = await analyzeInWorker(mono)
      // DJ tempos sit in 70–180: double or halve an analysis outside that.
      let bpm = a.bpm
      while (bpm < 70) bpm *= 2
      while (bpm > 180) bpm /= 2
      deck.analysis = a
      deck.grid = { bpm, offset: beatOffset(copy, 11025, bpm) }
      deck.onChange()
    } catch (e) {
      console.error(e)
      setError(t('Lagu ini tidak bisa dibuka browser.', "The browser can't open this song."))
    } finally {
      setBusy('')
    }
  }

  const pitchPct = (deck.rate - 1) * 100

  return (
    <div className={cn('flex min-w-0 flex-col gap-2 rounded-2xl border bg-background p-2 sm:p-3', full && 'min-h-0')}>
      <div className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg text-sm font-bold text-black" style={{ background: color }}>
          {side}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{deck.name || t('Belum ada lagu', 'No song yet')}</p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            <span ref={timeRef} />
            {deck.grid && ` · ${deck.bpm.toFixed(1)} BPM`}
            {deck.analysis && ` · ${noteLetter(deck.analysis.key.tonic)}${deck.analysis.key.minor ? 'm' : ''} (${camelot(deck.analysis.key.tonic, deck.analysis.key.minor)})`}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} disabled={!!busy}>
          {busy ? <Loader2 className="animate-spin" /> : <FolderOpen />}
          <span className="hidden sm:inline">{t('Buka', 'Open')}</span>
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*,video/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void open(f)
            e.target.value = ''
          }}
        />
      </div>
      {busy && <p className="text-xs text-muted-foreground">{busy}</p>}
      {error && <ErrorNote message={error} />}
      <canvas ref={wave} className={cn('w-full rounded-lg bg-zinc-900 text-white', full ? 'min-h-0 flex-1' : 'h-20')} />
      <canvas
        ref={over}
        className="h-6 w-full cursor-pointer rounded bg-zinc-900/80"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          deck.seek(((e.clientX - r.left) / r.width) * deck.duration)
        }}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <Button size="sm" onClick={() => deck.toggle()} disabled={!deck.buffer} className="min-w-16">
          {deck.playing ? <Pause /> : <Play />}
        </Button>
        <Button size="sm" variant="outline" onClick={() => deck.cuePress()} disabled={!deck.buffer}>
          CUE
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!deck.grid || !other.grid}
          onClick={() => deck.syncTo(other)}
          title={t('Samakan tempo dan ketukan dengan deck lain', 'Match tempo and beat to the other deck')}
        >
          SYNC
        </Button>
        <Button size="sm" variant={deck.keyLock ? 'default' : 'ghost'} onClick={() => deck.setKeyLock(!deck.keyLock)} title={t('Kunci nada saat tempo diubah', 'Keep the key when the tempo changes')}>
          <Lock /> KEY
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <Repeat className="size-3.5 text-muted-foreground" />
        {LOOPS.map((b) => (
          <button
            key={b}
            type="button"
            disabled={!deck.buffer}
            onClick={() => deck.setLoop(b)}
            className={cn('h-7 min-w-8 rounded-md border px-1.5 text-xs', deck.loop?.beats === b && 'border-transparent bg-yellow-400 text-black')}
          >
            {b === 0.5 ? '½' : b}
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-border" />
        {deck.hotCues.map((c, i) => (
          <button
            key={i}
            type="button"
            disabled={!deck.buffer}
            onClick={() => deck.hotCue(i, clearing)}
            className={cn('h-7 min-w-7 rounded-md border px-1.5 text-xs font-semibold', c !== null && 'border-transparent bg-sky-400 text-black')}
          >
            {i + 1}
          </button>
        ))}
        <button type="button" onClick={() => setClearing((v) => !v)} className={cn('h-7 rounded-md px-1.5 text-[11px] text-muted-foreground', clearing && 'bg-destructive text-white')}>
          {t('hapus', 'del')}
        </button>
      </div>
      <div className="flex items-center gap-2">
        <Slider
          label={`${pitchPct >= 0 ? '+' : ''}${pitchPct.toFixed(1)}%`}
          value={pitchPct}
          min={-range}
          max={range}
          step={0.1}
          onChange={(v) => deck.setRate(1 + v / 100)}
          onDoubleClick={() => deck.setRate(1)}
          className="flex-1"
        />
        <select value={range} onChange={(e) => setRange(Number(e.target.value) as (typeof RANGES)[number])} className="h-7 rounded-md border bg-background px-1 text-xs">
          {RANGES.map((r) => (
            <option key={r} value={r}>
              ±{r}%
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function Channel({ deck, label }: { deck: Deck; label: string }) {
  const t = useT()
  const [eq, setEq] = useState({ high: 0, mid: 0, low: 0 })
  const [filter, setFilter] = useState(0)
  const [gain, setGain] = useState(1)
  const [fader, setFader] = useState(0.9)
  useEffect(() => deck.setFader(0.9), [deck])
  const band = (b: 'high' | 'mid' | 'low', name: string) => (
    <Slider
      vertical
      label={name}
      value={eq[b]}
      min={-26}
      max={6}
      step={0.5}
      onChange={(v) => {
        setEq((e) => ({ ...e, [b]: v }))
        deck.setEq(b, v)
      }}
      onDoubleClick={() => {
        setEq((e) => ({ ...e, [b]: 0 }))
        deck.setEq(b, 0)
      }}
    />
  )
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs font-semibold">{label}</span>
      <Slider label="Gain" value={gain} min={0} max={2} onChange={(v) => (setGain(v), deck.setGain(v))} />
      <div className="flex gap-1">
        {band('high', 'HI')}
        {band('mid', 'MID')}
        {band('low', 'LOW')}
      </div>
      <Slider
        label={t('Filter', 'Filter')}
        value={filter}
        min={-1}
        max={1}
        onChange={(v) => (setFilter(v), deck.setFilter(v))}
        onDoubleClick={() => (setFilter(0), deck.setFilter(0))}
      />
      <Slider vertical label={t('Volume', 'Volume')} value={fader} min={0} max={1} onChange={(v) => (setFader(v), deck.setFader(v))} />
    </div>
  )
}

export default function DjMixer() {
  const t = useT()
  const stage = useStage()
  // Made in an effect (not during render) so a remount gets a fresh AudioContext.
  const [mixer, setMixer] = useState<Mixer | null>(null)
  const [xf, setXf] = useState(0)
  const [fx, setFx] = useState({ echo: 0, flanger: 0, reverb: 0 })
  useEffect(() => {
    const m = new Mixer()
    setMixer(m)
    return () => m.close()
  }, [])

  const setEffect = (k: keyof typeof fx, v: number) => {
    if (!mixer) return
    setFx((f) => ({ ...f, [k]: v }))
    const master = mixer.crossfade <= 0 ? mixer.a : mixer.b
    mixer.setFx(k, v, master.bpm || mixer.a.bpm || mixer.b.bpm)
  }

  // Keyboard: Q/P play A/B, W/O cue, arrow keys move the crossfader.
  useEffect(() => {
    if (!mixer) return
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey) return
      const map: Record<string, () => void> = {
        KeyQ: () => mixer.a.toggle(),
        KeyW: () => mixer.a.cuePress(),
        KeyP: () => mixer.b.toggle(),
        KeyO: () => mixer.b.cuePress(),
        ArrowLeft: () => {
          const v = Math.max(-1, mixer.crossfade - 0.1)
          mixer.setCrossfade(v)
          setXf(v)
        },
        ArrowRight: () => {
          const v = Math.min(1, mixer.crossfade + 0.1)
          mixer.setCrossfade(v)
          setXf(v)
        },
      }
      const f = map[e.code]
      if (f) {
        e.preventDefault()
        f()
      }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [mixer])

  if (!mixer) return null

  return (
    <div className="space-y-6">
      <Stage stage={stage} title="DJ Mixer" className="rounded-3xl border bg-card p-2 shadow-xs sm:p-4">
        <div className={cn('grid gap-2 lg:grid-cols-[1fr_auto_1fr]', stage.full && 'min-h-0 flex-1 grid-cols-[1fr_auto_1fr]')}>
          <DeckPanel deck={mixer.a} other={mixer.b} side="A" color="#a3e635" full={stage.full} />
          <div className="flex flex-col items-center gap-3 rounded-2xl border bg-muted/40 p-2">
            <div className="flex gap-3">
              <Channel deck={mixer.a} label="A" />
              <Channel deck={mixer.b} label="B" />
            </div>
            <div className="w-full max-w-52">
              <Slider
                label={t('Crossfader', 'Crossfader')}
                value={xf}
                min={-1}
                max={1}
                onChange={(v) => {
                  setXf(v)
                  mixer.setCrossfade(v)
                }}
                onDoubleClick={() => {
                  setXf(0)
                  mixer.setCrossfade(0)
                }}
              />
            </div>
            <div className="grid w-full max-w-52 grid-cols-3 gap-1">
              <Slider vertical label="Echo" value={fx.echo} min={0} max={1} onChange={(v) => setEffect('echo', v)} />
              <Slider vertical label="Flanger" value={fx.flanger} min={0} max={1} onChange={(v) => setEffect('flanger', v)} />
              <Slider vertical label="Reverb" value={fx.reverb} min={0} max={1} onChange={(v) => setEffect('reverb', v)} />
            </div>
          </div>
          <DeckPanel deck={mixer.b} other={mixer.a} side="B" color="#38bdf8" full={stage.full} />
        </div>
        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-3 flex')}>
          <StageButton onClick={stage.enter} />
          <MixRecorder source={() => ({ ctx: mixer.ctx, node: mixer.master })} name="DJ mix" />
        </div>
      </Stage>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Buka satu lagu di tiap deck (file dari perangkatmu; tidak ada lagu bawaan). BPM, kunci, dan grid ketukan dihitung di perangkat. SYNC menyamakan tempo dan ketukan dengan deck lain; KEY mengunci nada saat tempo diubah (diproses beberapa detik di latar). Loop ½–8 ketukan dan 4 hot cue (tekan untuk menandai, tekan lagi untuk lompat; "hapus" lalu tekan cue untuk membuangnya). Klik ganda slider untuk mengembalikannya ke tengah. Keyboard: Q/P play deck A/B, W/O cue, ←/→ crossfader. Hasil mix bisa direkam ke MP3/WAV.',
          'Open a song on each deck (files from your device; no songs are built in). BPM, key and beat grid are worked out on your device. SYNC matches tempo and beat to the other deck; KEY keeps the key when you change the tempo (processed in the background for a few seconds). Loops of ½–8 beats and 4 hot cues (press to set, press again to jump; "del" then a cue to remove it). Double-click a slider to centre it. Keyboard: Q/P play deck A/B, W/O cue, ←/→ crossfader. Record your mix to MP3/WAV.',
        )}
      </p>
    </div>
  )
}
