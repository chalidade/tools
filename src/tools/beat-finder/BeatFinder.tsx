import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Loader2, Music4 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { IconButton } from '@/components/tool/IconButton'
import { PlayerBar, useTransport } from '@/components/tool/PlayerBar'
import { Segmented } from '@/components/tool/Segmented'
import { Slider } from '@/components/tool/Slider'
import { SongPicker, SongShell, useSong, type OpenSong } from '@/components/tool/SongPanel'
import { encodeStereo } from '@/lib/audio-tap'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { toMono } from '@/tools/bpm-key/analyze'
import { bpmText, STEADY } from '@/tools/bpm-key/names'
import { mixDown, StemMixer } from '@/tools/vocal-remover/mixer'
import type { Beats } from './beats'
import type { BeatRequest } from './worker'

type Meter = 3 | 4
interface Mark {
  time: number
  /** 1-based; bar 0 is a pickup before the first "one". */
  bar: number
  beat: number
}

function track(samples: Float32Array, bpm?: number): Promise<Beats> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = (e: MessageEvent<Beats>) => {
      resolve(e.data)
      w.terminate()
    }
    w.onerror = (e) => {
      reject(e)
      w.terminate()
    }
    const msg: BeatRequest = { samples, bpm }
    w.postMessage(msg)
  })
}

const marksOf = (times: number[], first: number, meter: Meter): Mark[] =>
  times.map((time, i) => ({ time, bar: Math.floor((i - first) / meter) + 1, beat: ((((i - first) % meter) + meter) % meter) + 1 }))

/** A short tick on every beat, higher and louder on the one. */
function writeClicks(buffer: AudioBuffer, marks: Mark[]) {
  const rate = buffer.sampleRate
  const out = new Float32Array(buffer.length)
  const len = Math.round(0.04 * rate)
  for (const m of marks) {
    const at = Math.round(m.time * rate)
    const [freq, gain] = m.beat === 1 ? [1760, 0.7] : [1175, 0.45]
    for (let i = 0; i < len && at + i < out.length; i++) out[at + i] += gain * Math.sin((2 * Math.PI * freq * i) / rate) * Math.exp(-i / (0.008 * rate))
  }
  for (let c = 0; c < buffer.numberOfChannels; c++) buffer.copyToChannel(out, c)
}

export default function BeatFinder() {
  const t = useT()
  const songs = useSong()
  const { song, error, setError } = songs
  const [beats, setBeats] = useState<{ id: number; auto: number; data: Beats } | null>(null)
  const [busy, setBusy] = useState(false)
  const [meter, setMeter] = useState<Meter>(4)
  const [shift, setShift] = useState(0)
  const [level, setLevel] = useState(0.7)
  const [saving, setSaving] = useState(false)
  const mono = useRef<{ id: number; samples: Float32Array } | null>(null)

  useEffect(() => {
    if (!song) return
    let gone = false
    setBusy(true)
    ;(async () => {
      const samples = await toMono(song.buffer)
      const data = await track(samples)
      if (gone) return
      mono.current = { id: song.id, samples }
      setShift(0)
      setBeats({ id: song.id, auto: data.bpm, data })
    })()
      .catch(() => !gone && setError(tr('Gagal mencari ketukan di lagu ini.', "Couldn't find the beats of this song.")))
      .finally(() => !gone && setBusy(false))
    return () => {
      gone = true
    }
  }, [song, setError])

  const current = beats && song && beats.id === song.id ? beats : null
  const marks = useMemo(() => (current ? marksOf(current.data.times, (current.data.first[meter] + shift) % meter, meter) : []), [current, meter, shift])
  const speed = current ? (Math.round((current.data.bpm / current.auto) * 2) / 2 as 0.5 | 1 | 2) : 1

  async function retempo(factor: number) {
    if (!song || !current || mono.current?.id !== song.id) return
    setBusy(true)
    try {
      const data = await track(mono.current.samples, current.auto * factor)
      setShift(0)
      setBeats({ ...current, data })
    } finally {
      setBusy(false)
    }
  }

  const save = (text: string, type: string, name: string) => downloadBlob(new Blob([text], { type }), `${song!.name}-${name}`)
  const sec = (n: number) => n.toFixed(3)
  const csv = () => save(`time,bar,beat\n${marks.map((m) => `${sec(m.time)},${m.bar},${m.beat}`).join('\n')}\n`, 'text/csv', 'beats.csv')
  const labels = () => save(`${marks.map((m) => `${m.time.toFixed(6)}\t${m.time.toFixed(6)}\t${m.bar}.${m.beat}`).join('\n')}\n`, 'text/plain', 'labels.txt')
  const json = () =>
    save(JSON.stringify({ bpm: Number(current!.data.bpm.toFixed(2)), meter, beats: marks.map((m) => ({ ...m, time: Number(sec(m.time)) })) }, null, 2), 'application/json', 'beats.json')

  async function saveMix(format: 'mp3' | 'wav') {
    if (!song) return
    setError('')
    setSaving(true)
    try {
      const clicks = new AudioBuffer({ length: song.buffer.length, numberOfChannels: 2, sampleRate: song.buffer.sampleRate })
      writeClicks(clicks, marks)
      const stereo = stereoOf(song.buffer)
      const planes = mixDown([{ buffer: stereo, level: 0.8 }, { buffer: clicks, level: Math.max(0.1, level) }])
      for (const p of planes) for (let i = 0; i < p.length; i++) p[i] = Math.max(-1, Math.min(1, p[i]))
      downloadBlob(await encodeStereo(planes, song.buffer.sampleRate, format), `${song.name}-click.${format}`)
    } catch {
      setError(t('Gagal menyimpan. Coba format WAV.', "Couldn't save. Try WAV."))
    } finally {
      setSaving(false)
    }
  }

  const found = marks.length > 1
  return (
    <SongShell
      side={
        <>
          <SongPicker {...songs} disabled={saving} />
          <Segmented
            label="Tempo"
            value={speed}
            disabled={!found || busy}
            options={[
              { value: 0.5, label: t('½ lambat', 'Half') },
              { value: 1, label: t('Deteksi', 'Detected') },
              { value: 2, label: t('2× cepat', 'Double') },
            ]}
            onChange={(f) => void retempo(f)}
          />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Segmented
              label={t('Birama', 'Time signature')}
              value={meter}
              disabled={!found}
              options={[
                { value: 4, label: '4/4' },
                { value: 3, label: '3/4' },
              ]}
              onChange={(m) => {
                setMeter(m)
                setShift(0)
              }}
            />
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">{t('Geser ketukan 1', 'Move beat 1')}</p>
              <div className="flex rounded-xl border p-1">
                <IconButton label={t('Ketukan 1 lebih awal', 'Beat 1 earlier')} disabled={!found} onClick={() => setShift((s) => (s + meter - 1) % meter)}>
                  <ChevronLeft />
                </IconButton>
                <IconButton label={t('Ketukan 1 lebih akhir', 'Beat 1 later')} disabled={!found} onClick={() => setShift((s) => (s + 1) % meter)}>
                  <ChevronRight />
                </IconButton>
              </div>
            </div>
          </div>
          <Slider label={t('Bunyi klik', 'Click volume')} text={`${Math.round(level * 100)}%`} min={0} max={1} step={0.05} value={level} onChange={setLevel} disabled={!found} />
          <div className="space-y-2 lg:mt-auto">
            <p className="text-xs font-medium text-muted-foreground">{t('Unduh peta ketukan', 'Download the beat map')}</p>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" disabled={!found} onClick={csv}>
                CSV
              </Button>
              <Button variant="outline" disabled={!found} onClick={labels}>
                Audacity
              </Button>
              <Button variant="outline" disabled={!found} onClick={json}>
                JSON
              </Button>
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Button className="bg-gradient-brand font-semibold text-brand-ink" disabled={!found || saving} onClick={() => void saveMix('mp3')}>
                {saving ? <Loader2 className="animate-spin" /> : <Download />}
                {t('Lagu + klik MP3', 'Song + click MP3')}
              </Button>
              <Button variant="outline" disabled={!found || saving} onClick={() => void saveMix('wav')}>
                WAV
              </Button>
            </div>
          </div>
        </>
      }
    >
      {song && current && found ? (
        <Deck key={song.id} song={song} beats={current.data} marks={marks} meter={meter} level={level} busy={busy} />
      ) : (
        !error && (
          <div className="mx-auto max-w-sm space-y-3 py-8 text-center text-sm text-muted-foreground">
            {busy ? <Loader2 className="mx-auto size-8 animate-spin text-brand-2" /> : <Music4 className="mx-auto size-8 text-brand-2" />}
            <p>
              {busy
                ? t('Mencari ketukan…', 'Finding the beats…')
                : current
                  ? t('Tidak ada ketukan yang jelas di file ini.', 'No clear beat in this file.')
                  : t(
                      'Buka lagu untuk melihat posisi tiap ketukan dan awal tiap bar. Cocok untuk memotong video pas di ketukan, membuat remix, atau latihan dengan klik.',
                      'Open a song to see where every beat and bar falls. Handy for cutting video on the beat, remixing, or practising with a click.',
                    )}
            </p>
          </div>
        )
      )}
      {error && <ErrorNote message={error} />}
    </SongShell>
  )
}

function stereoOf(b: AudioBuffer) {
  if (b.numberOfChannels > 1) return b
  const out = new AudioBuffer({ length: b.length, numberOfChannels: 2, sampleRate: b.sampleRate })
  out.copyToChannel(b.getChannelData(0), 0)
  out.copyToChannel(b.getChannelData(0), 1)
  return out
}

/** Seconds of song across the picture. */
const SPAN = 8
const BIN = 0.01

function Deck({ song, beats, marks, meter, level, busy }: { song: OpenSong; beats: Beats; marks: Mark[]; meter: Meter; level: number; busy: boolean }) {
  const t = useT()
  const [{ mixer, clicks }] = useState(() => {
    const clicks = new AudioBuffer({ length: song.buffer.length, numberOfChannels: 1, sampleRate: song.buffer.sampleRate })
    return { clicks, mixer: new StemMixer([{ id: 'song', buffer: song.buffer }, { id: 'click', buffer: clicks }]) }
  })
  const { playing, time, toggle, seek } = useTransport(mixer)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    writeClicks(clicks, marks)
    // A playing source keeps the samples it started with: start it again in place.
    if (mixer.playing) mixer.seek(mixer.time)
  }, [marks, clicks, mixer])
  useEffect(() => mixer.setLevel('click', level), [mixer, level])

  // Loudness every 10 ms, drawn around the play head.
  const bins = useMemo(() => {
    const data = song.buffer.getChannelData(0)
    const size = BIN * song.buffer.sampleRate
    const out = new Float32Array(Math.ceil(data.length / size))
    let top = 0.05
    for (let b = 0; b < out.length; b++) {
      let m = 0
      for (let i = Math.floor(b * size); i < Math.min(data.length, (b + 1) * size); i += 4) m = Math.max(m, Math.abs(data[i]))
      out[b] = m
      top = Math.max(top, m)
    }
    return out.map((v) => v / top)
  }, [song])

  const now = marks.findIndex((m) => m.time > time + 0.02)
  const mark = marks[(now < 0 ? marks.length : now) - 1]
  const from = Math.max(0, Math.min(time - SPAN / 3, Math.max(0, mixer.duration - SPAN)))

  useEffect(() => {
    const el = canvas.current!
    const paint = () => {
      const dpr = window.devicePixelRatio || 1
      const w = el.clientWidth
      const h = el.clientHeight
      if (el.width !== Math.round(w * dpr)) el.width = Math.round(w * dpr)
      if (el.height !== Math.round(h * dpr)) el.height = Math.round(h * dpr)
      const ctx = el.getContext('2d')!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const css = getComputedStyle(el)
      const color = (n: string) => css.getPropertyValue(n).trim()
      const x = (s: number) => ((s - from) / SPAN) * w
      const mid = h / 2 + 8
      ctx.fillStyle = color('--muted-foreground')
      ctx.globalAlpha = 0.55
      const wide = (BIN / SPAN) * w
      for (let b = Math.floor(from / BIN); b < bins.length && x(b * BIN) < w; b++) {
        const tall = Math.max(1, bins[b] * (h - 44))
        ctx.fillRect(x(b * BIN), mid - tall / 2, Math.max(0.7, wide * 0.8), tall)
      }
      ctx.font = `11px ${css.getPropertyValue('--font-mono') || 'monospace'}`
      ctx.textBaseline = 'top'
      for (const m of marks) {
        const at = x(m.time)
        if (at < -20 || at > w) continue
        const one = m.beat === 1
        ctx.globalAlpha = one ? 1 : 0.4
        ctx.fillStyle = color(one ? '--brand-2' : '--foreground')
        ctx.fillRect(at - (one ? 1 : 0.5), one ? 0 : 20, one ? 2 : 1, h)
        if (one) ctx.fillText(String(m.bar), at + 5, 3)
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = color('--foreground')
      ctx.fillRect(x(time) - 1, 0, 2, h)
    }
    paint()
    const watch = new ResizeObserver(paint)
    watch.observe(el)
    return () => watch.disconnect()
  }, [bins, marks, time, from])

  return (
    <>
      <PlayerBar
        title={song.file.name}
        info={
          <>
            <span className="rounded-full border px-2 py-0.5 font-mono text-xs text-foreground">{bpmText(beats.bpm)} BPM</span>
            <span className="text-xs">
              {marks.length} {t('ketukan', 'beats')} · {marks.at(-1)!.bar} {t('bar', 'bars')}
            </span>
            {busy && <Loader2 className="size-3.5 animate-spin" />}
          </>
        }
        playing={playing}
        time={time}
        duration={mixer.duration}
        onToggle={toggle}
        onSeek={seek}
      />
      <canvas
        ref={canvas}
        aria-label={t('Gelombang suara dengan garis ketukan. Klik untuk pindah.', 'Waveform with beat lines. Click to jump.')}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          seek(from + ((e.clientX - r.left) / r.width) * SPAN)
        }}
        className="h-40 w-full cursor-pointer rounded-2xl border bg-background sm:h-48"
      />
      <div className="flex justify-center gap-3" aria-hidden>
        {Array.from({ length: meter }, (_, i) => (
          <span
            key={i}
            className={cn(
              'grid size-12 place-items-center rounded-full border font-mono text-lg transition-colors duration-75',
              mark?.beat === i + 1 ? (i ? 'border-foreground text-foreground' : 'border-transparent bg-brand-fill text-brand-ink') : 'text-muted-foreground/50',
            )}
          >
            {i + 1}
          </span>
        ))}
      </div>
      {beats.confidence < STEADY && (
        <p className="text-center text-xs text-muted-foreground">
          {t('Temponya kurang ajek di lagu ini, jadi cek dulu dengan bunyi klik.', 'The tempo of this song is not steady, so check it against the click first.')}
        </p>
      )}
      {song.buffer.duration > 8 * 60 && (
        <p className="text-center text-xs text-muted-foreground">{t('Hanya 8 menit pertama yang dipetakan.', 'Only the first 8 minutes are mapped.')}</p>
      )}
    </>
  )
}
