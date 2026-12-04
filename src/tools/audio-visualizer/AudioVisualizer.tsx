import { useEffect, useRef, useState } from 'react'
import { Download, ImagePlus, Pause, Play, Video, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { decodeImage, type DecodedImage } from '@/lib/image'
import { NoEncoderError, formatTime, hasWebCodecs, parseTime } from '@/lib/media'
import { SIZES, Smoother, drawFrame, renderVideo, spectrumBands, type Look, type RatioId, type Style } from './render'

const COLORS = ['#a3e635', '#38bdf8', '#f472b6', '#facc15', '#ffffff', '#fb923c']

export default function AudioVisualizer() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [song, setSong] = useState<AudioBuffer | null>(null)
  const [opening, setOpening] = useState(false)
  const [look, setLook] = useState<Look>({ style: 'bars', color: COLORS[0], title: '', artist: '', cover: null, blurBg: true })
  const [ratio, setRatio] = useState<RatioId>('9:16')
  const [range, setRange] = useState({ from: '0:00', to: '' })
  const [playing, setPlaying] = useState(false)
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null)
  const [error, setError] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const coverInput = useRef<HTMLInputElement>(null)
  const live = useRef<{ ctx: AudioContext; src: AudioBufferSourceNode; raf: number } | null>(null)
  const cancel = useRef(false)

  async function open(f: File) {
    setError('')
    setOpening(true)
    try {
      const buf = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await f.arrayBuffer())
      setFile(f)
      setSong(buf)
      setLook((l) => ({ ...l, title: l.title || f.name.replace(/\.[^.]+$/, '') }))
      setRange({ from: '0:00', to: formatTime(Math.min(buf.duration, 60)).replace(/\.\d+$/, '') })
    } catch {
      setError(t('Audio ini tidak bisa dibuka browser.', "The browser can't open this audio."))
    } finally {
      setOpening(false)
    }
  }

  const from = parseTime(range.from) ?? 0
  const to = Math.min(song?.duration ?? 0, parseTime(range.to) ?? song?.duration ?? 0)

  // Still preview whenever the look changes and nothing plays.
  useEffect(() => {
    const c = canvas.current
    if (!c || playing) return
    const [w, h] = SIZES[ratio]
    c.width = w
    c.height = h
    const fake = new Float32Array(48).map((_, i) => 0.25 + 0.5 * Math.abs(Math.sin(i * 0.37)) * (1 - i / 64))
    const wave = new Float32Array(2048).map((_, i) => Math.sin(i / 30) * 0.4 * Math.sin(i / 400))
    drawFrame(c.getContext('2d')!, w, h, look, wave, fake, 0)
  }, [look, ratio, playing, song])

  function stopLive() {
    const l = live.current
    if (!l) return
    live.current = null
    cancelAnimationFrame(l.raf)
    try {
      l.src.stop()
    } catch {
      /* ended */
    }
    void l.ctx.close()
    setPlaying(false)
  }
  function playLive() {
    if (!song || !canvas.current) return
    stopLive()
    const ctx = new AudioContext()
    const src = ctx.createBufferSource()
    src.buffer = song
    const an = ctx.createAnalyser()
    an.fftSize = 2048
    src.connect(an).connect(ctx.destination)
    src.start(0, from, Math.max(0.1, to - from))
    src.onended = stopLive
    const buf = new Float32Array(2048)
    const smooth = new Smoother()
    const c = canvas.current
    const [w, h] = SIZES[ratio]
    const g = c.getContext('2d')!
    const t0 = ctx.currentTime
    const l = { ctx, src, raf: 0 }
    const tick = () => {
      l.raf = requestAnimationFrame(tick)
      an.getFloatTimeDomainData(buf)
      drawFrame(g, w, h, lookRef.current, buf, smooth.next(spectrumBands(buf, 48, ctx.sampleRate)), ctx.currentTime - t0)
    }
    live.current = l
    tick()
    setPlaying(true)
  }
  const lookRef = useRef(look)
  lookRef.current = look
  useEffect(() => () => stopLive(), [])
  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result])

  async function render() {
    if (!song) return
    stopLive()
    setError('')
    setResult(null)
    cancel.current = false
    setJob({ progress: 0, startedAt: Date.now() })
    try {
      const blob = await renderVideo({ song, from, to: Math.max(from + 1, to), ratio, fps: 30, look }, (p) => setJob((j) => (j ? { ...j, progress: p } : j)), () => cancel.current)
      setResult({ blob, url: URL.createObjectURL(blob) })
    } catch (e) {
      if (!cancel.current)
        setError(
          e instanceof NoEncoderError
            ? t('Browser ini tidak bisa membuat video MP4. Coba Chrome atau Edge terbaru.', "This browser can't make MP4 video. Try a recent Chrome or Edge.")
            : t('Gagal membuat video.', "Couldn't make the video."),
        )
    } finally {
      setJob(null)
    }
  }

  if (!hasWebCodecs()) return <ErrorNote message={t('Browser ini belum mendukung pembuatan video (WebCodecs). Coba Chrome, Edge, atau Safari terbaru.', "This browser can't encode video yet (WebCodecs). Try a recent Chrome, Edge or Safari.")} />

  if (!song || !file)
    return (
      <div className="space-y-4">
        <FileDrop accept="audio/*,video/*" label={t('Tarik lagu atau podcast ke sini', 'Drop a song or podcast here')} busyLabel={opening ? t('Membuka…', 'Opening…') : undefined} onFiles={(f) => void open(f[0])} />
        {error && <ErrorNote message={error} />}
      </div>
    )

  const [w, h] = SIZES[ratio]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="space-y-3">
        <div className="flex justify-center rounded-3xl border bg-muted/30 p-3">
          <canvas ref={canvas} width={w} height={h} className="max-h-[70vh] w-auto max-w-full rounded-xl shadow" style={{ aspectRatio: `${w} / ${h}` }} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => (playing ? stopLive() : playLive())}>
            {playing ? <Pause /> : <Play />} {playing ? t('Berhenti', 'Stop') : t('Pratinjau', 'Preview')}
          </Button>
          <Button onClick={() => void render()} disabled={!!job}>
            <Video /> {t('Buat video MP4', 'Make MP4 video')}
          </Button>
        </div>
        {job && (
          <ProgressCard
            label={t('Membuat video…', 'Making the video…')}
            progress={job.progress}
            startedAt={job.startedAt}
            action={
              <Button variant="ghost" onClick={() => (cancel.current = true)}>
                {t('Batal', 'Cancel')}
              </Button>
            }
          />
        )}
        {result && (
          <div className="space-y-2 rounded-2xl border bg-card p-3">
            <video src={result.url} controls className="max-h-96 w-full rounded-lg bg-black" />
            <Button onClick={() => downloadBlob(result.blob, `${(look.title || 'visualizer').replace(/[\\/:*?"<>|]+/g, '-')}.mp4`)}>
              <Download /> {t('Unduh MP4', 'Download MP4')}
            </Button>
          </div>
        )}
        {error && <ErrorNote message={error} />}
      </div>

      <div className="space-y-4 rounded-3xl border bg-card p-4 shadow-xs">
        <Segmented
          label={t('Gaya', 'Style')}
          value={look.style}
          onChange={(s: Style) => setLook((l) => ({ ...l, style: s }))}
          options={[
            { value: 'bars', label: t('Batang', 'Bars') },
            { value: 'wave', label: t('Gelombang', 'Wave') },
            { value: 'circle', label: t('Lingkaran', 'Circle') },
          ]}
        />
        <Segmented label={t('Ukuran', 'Size')} value={ratio} onChange={setRatio} options={(['9:16', '1:1', '16:9'] as RatioId[]).map((r) => ({ value: r, label: r }))} />
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Warna', 'Colour')}</p>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button key={c} type="button" aria-label={c} onClick={() => setLook((l) => ({ ...l, color: c }))} className="size-8 rounded-full border-2" style={{ background: c, borderColor: look.color === c ? 'var(--foreground)' : 'transparent' }} />
            ))}
          </div>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="text-xs text-muted-foreground">{t('Judul', 'Title')}</span>
          <input value={look.title} onChange={(e) => setLook((l) => ({ ...l, title: e.target.value }))} className="h-9 w-full rounded-xl border bg-background px-3" />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-xs text-muted-foreground">{t('Artis / nama podcast', 'Artist / podcast name')}</span>
          <input value={look.artist} onChange={(e) => setLook((l) => ({ ...l, artist: e.target.value }))} className="h-9 w-full rounded-xl border bg-background px-3" />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => coverInput.current?.click()}>
            <ImagePlus /> {look.cover ? t('Ganti cover', 'Change cover') : t('Tambah cover', 'Add cover')}
          </Button>
          {look.cover && (
            <Button variant="ghost" size="sm" onClick={() => setLook((l) => ({ ...l, cover: null }))}>
              <X /> {t('Hapus', 'Remove')}
            </Button>
          )}
          <input
            ref={coverInput}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                const img: DecodedImage = await decodeImage(f)
                setLook((l) => ({ ...l, cover: img }))
              } catch {
                setError(t('Gambar tidak bisa dibuka.', "The image couldn't be opened."))
              }
            }}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={look.blurBg} onChange={(e) => setLook((l) => ({ ...l, blurBg: e.target.checked }))} />
            {t('Latar cover buram', 'Blurred cover background')}
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">{t('Mulai', 'From')}</span>
            <input value={range.from} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} className="h-9 w-full rounded-xl border bg-background px-3 tabular-nums" />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">{t('Sampai', 'To')}</span>
            <input value={range.to} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} className="h-9 w-full rounded-xl border bg-background px-3 tabular-nums" />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          {file.name} · {formatTime(song.duration).replace(/\.\d+$/, '')} · {t('video', 'video')} {formatTime(Math.max(0, to - from)).replace(/\.\d+$/, '')}
        </p>
        <Button variant="ghost" size="sm" onClick={() => (stopLive(), setSong(null), setFile(null), setResult(null))}>
          {t('Ganti audio', 'Change audio')}
        </Button>
      </div>
    </div>
  )
}
