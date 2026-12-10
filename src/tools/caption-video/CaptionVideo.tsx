import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FileText, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob, withExtension } from '@/lib/download'
import { audioMono, formatSize, hasWebCodecs, isCanceled, NoEncoderError, probeMedia } from '@/lib/media'
import { redrawVideo } from '@/lib/video-redraw'
import { useT } from '@/lib/i18n'
import { writeSubtitle } from '../subtitle/subtitle'
import { MODEL_BYTES } from '../transkrip/transcript'
import type { Segment } from '../transkrip/whisper'
import type { Reply, Request } from '../transkrip/worker'
import { drawCaption, screens, toCues, wordsOf, type CaptionStyle } from './captions'

type Lang = 'id' | 'en' | 'auto'
type Job = { label: string; progress: number; startedAt: number; cancel?: () => void }

const parseNum = (v: string) => {
  const n = parseFloat(v.replace(',', '.'))
  return Number.isFinite(n) ? Math.max(0, n) : null
}

export default function CaptionVideo() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [lang, setLang] = useState<Lang>('id')
  const [segments, setSegments] = useState<Segment[] | null>(null)
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [style, setStyle] = useState<CaptionStyle>({
    perScreen: 2,
    highlight: true,
    font: 'sans',
    size: 7,
    color: '#ffffff',
    accent: '#c8f560',
    outline: 10,
    position: 'bottom',
    upper: true,
  })
  const workerRef = useRef<Worker | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => () => workerRef.current?.terminate(), [])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  const words = useMemo(() => (segments ? wordsOf(segments) : []), [segments])
  const groups = useMemo(() => screens(words, style.perScreen), [words, style.perScreen])
  const live = useRef({ groups, style })
  live.current = { groups, style }

  // Caption preview over the playing video.
  useEffect(() => {
    const v = videoRef.current
    const c = canvasRef.current
    if (!v || !c || !size) return
    let raf = 0
    const tick = () => {
      const r = v.getBoundingClientRect()
      if (c.width !== Math.round(r.width) || c.height !== Math.round(r.height)) {
        c.width = Math.round(r.width)
        c.height = Math.round(r.height)
      }
      const ctx = c.getContext('2d')!
      ctx.clearRect(0, 0, c.width, c.height)
      // The video is letterboxed inside its box: draw over the picture only.
      const s = Math.min(c.width / size.w, c.height / size.h)
      const w = size.w * s
      const h = size.h * s
      ctx.save()
      ctx.translate((c.width - w) / 2, (c.height - h) / 2)
      drawCaption(ctx, w, h, live.current.groups, v.currentTime, live.current.style)
      ctx.restore()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [size, url])

  async function open(files: File[]) {
    const f = files[0]
    setError(null)
    setSegments(null)
    try {
      const info = await probeMedia(f)
      if (!info.video) throw new Error('no video')
      if (!info.audio) {
        setError(t('Video ini tidak punya suara untuk dijadikan caption.', 'This video has no sound to caption.'))
        return
      }
      setFile(f)
      setSize({ w: info.video.width, h: info.video.height })
      setUrl(URL.createObjectURL(f))
    } catch {
      setError(t('File ini bukan video yang bisa dibaca browser (MP4, MOV, WebM).', "This isn't a video the browser can read (MP4, MOV, WebM)."))
    }
  }

  async function transcribe() {
    if (!file) return
    setError(null)
    setJob({ label: t('Membaca suara…', 'Reading audio…'), progress: 0, startedAt: Date.now() })
    let audio: Float32Array
    try {
      audio = await audioMono(file, 16000, (p) => setJob((j) => (j ? { ...j, progress: p } : j)))
    } catch {
      setJob(null)
      setError(t('Gagal membaca suara dari video ini.', "Couldn't read the audio from this video."))
      return
    }
    const worker = (workerRef.current ??= new Worker(new URL('../transkrip/worker.ts', import.meta.url), { type: 'module' }))
    const cancel = () => {
      worker.terminate()
      workerRef.current = null
      setJob(null)
    }
    let started = 0
    worker.onmessage = (e: MessageEvent<Reply>) => {
      const m = e.data
      if (m.type === 'download')
        setJob({ label: t(`Mengunduh model AI (${formatSize(MODEL_BYTES)}, sekali saja)…`, `Downloading the AI model (${formatSize(MODEL_BYTES)}, once)…`), progress: m.loaded / m.total, startedAt: Date.now(), cancel })
      else if (m.type === 'loading') setJob({ label: t('Menyiapkan model…', 'Preparing the model…'), progress: 1, startedAt: Date.now(), cancel })
      else if (m.type === 'progress') {
        started ||= Date.now()
        setSegments(m.segments)
        setJob({ label: t('Mengenali ucapan…', 'Recognizing speech…'), progress: m.done, startedAt: started, cancel })
      } else if (m.type === 'done') {
        setSegments(m.segments)
        setJob(null)
        if (!m.segments.length) setError(t('Tidak ada ucapan yang terdengar di video ini.', 'No speech was heard in this video.'))
      } else if (m.type === 'error') {
        cancel()
        setError(t('Transkrip gagal. Periksa koneksi (untuk unduhan model pertama) lalu coba lagi.', 'Transcription failed. Check your connection (for the first model download) and try again.'))
      }
    }
    const msg: Request = { type: 'run', audio, language: lang }
    worker.postMessage(msg, [audio.buffer])
  }

  function editSeg(i: number, patch: Partial<Segment>) {
    setSegments((s) => (s ? s.map((x, j) => (j === i ? { ...x, ...patch } : x)) : s))
  }

  async function render() {
    if (!file || !size) return
    setError(null)
    const max = 1920
    const k = Math.min(1, max / Math.max(size.w, size.h))
    const W = size.w * k
    const H = size.h * k
    let cancelFn: (() => void) | undefined
    setJob({ label: t('Membakar caption ke video…', 'Burning captions into the video…'), progress: 0, startedAt: Date.now() })
    try {
      const blob = await redrawVideo({
        file,
        width: W,
        height: H,
        draw: (ctx, frame, fw, fh, time) => {
          const w = ctx.canvas.width
          const h = ctx.canvas.height
          ctx.drawImage(frame, 0, 0, fw, fh, 0, 0, w, h)
          drawCaption(ctx, w, h, groups, time, style)
        },
        onProgress: (p) => setJob((j) => (j ? { ...j, progress: p, cancel: cancelFn } : j)),
        onStart: (c) => (cancelFn = c),
      })
      downloadBlob(blob, withExtension(file.name, '-caption.mp4'))
    } catch (e) {
      if (isCanceled(e)) return
      if (e instanceof NoEncoderError) setError(t('Browser ini tidak bisa membuat video MP4. Coba Chrome atau Edge terbaru.', "This browser can't encode MP4 video. Try the latest Chrome or Edge."))
      else setError(t('Gagal membuat video.', 'Could not make the video.'))
    } finally {
      setJob(null)
    }
  }

  function saveSrt() {
    if (!file) return
    downloadBlob(new Blob([writeSubtitle(toCues(words, style.perScreen), 'srt')], { type: 'application/x-subrip' }), withExtension(file.name, '.srt'))
  }

  if (!hasWebCodecs()) {
    return <ErrorNote message={t('Browser ini belum mendukung WebCodecs. Pakai Chrome, Edge, Safari 16.4+, atau Firefox 130+.', "This browser doesn't support WebCodecs yet. Use Chrome, Edge, Safari 16.4+, or Firefox 130+.")} />
  }

  const set = (p: Partial<CaptionStyle>) => setStyle((s) => ({ ...s, ...p }))
  const busy = !!job
  return (
    <div className="space-y-6">
      <FileDrop accept="video/*" label={file ? t('Ganti video', 'Change video') : t('Tarik video ke sini', 'Drop a video here')} onFiles={(f) => void open(f)} />
      {error && <ErrorNote message={error} />}

      {url && size && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div className="relative mx-auto max-w-full" style={{ width: size.w >= size.h ? '100%' : 'min(100%, 360px)' }}>
              <video ref={videoRef} src={url} controls playsInline className="w-full rounded-lg bg-black" />
              <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden />
            </div>

            {segments && segments.length > 0 && (
              <div className="space-y-2 rounded-2xl border bg-card p-4">
                <p className="text-sm font-medium">{t('Teks dan waktu (bisa dikoreksi)', 'Text and timing (editable)')}</p>
                <ul className="max-h-96 space-y-2 overflow-auto pr-1">
                  {segments.map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <div className="flex shrink-0 flex-col gap-1">
                        {(['start', 'end'] as const).map((k) => (
                          <input
                            key={k}
                            defaultValue={s[k].toFixed(2)}
                            aria-label={k === 'start' ? t('Mulai (detik)', 'Start (s)') : t('Selesai (detik)', 'End (s)')}
                            onBlur={(e) => {
                              const n = parseNum(e.target.value)
                              if (n !== null) editSeg(i, { [k]: n })
                            }}
                            className="w-20 rounded-md border bg-background px-2 py-1 font-mono text-xs"
                          />
                        ))}
                      </div>
                      <textarea
                        value={s.text}
                        onChange={(e) => editSeg(i, { text: e.target.value })}
                        onFocus={() => videoRef.current && (videoRef.current.currentTime = s.start)}
                        rows={2}
                        className="w-full rounded-md border bg-background px-2 py-1 text-sm"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
            <Segmented
              label={t('Bahasa yang diucapkan', 'Spoken language')}
              value={lang}
              disabled={busy}
              options={[
                { value: 'id', label: 'Indonesia' },
                { value: 'en', label: 'English' },
                { value: 'auto', label: t('Deteksi', 'Detect') },
              ]}
              onChange={setLang}
            />
            {job ? (
              <ProgressCard
                label={job.label}
                progress={job.progress}
                startedAt={job.startedAt}
                action={
                  job.cancel && (
                    <Button variant="ghost" size="sm" onClick={job.cancel}>
                      <X />
                      {t('Batal', 'Cancel')}
                    </Button>
                  )
                }
              />
            ) : (
              <Button className="w-full" variant={segments ? 'outline' : 'default'} onClick={() => void transcribe()}>
                <Sparkles />
                {segments ? t('Buat caption ulang', 'Caption again') : t('Buat caption otomatis', 'Make captions')}
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              {t(
                `AI (Whisper) berjalan di perangkatmu; model ±${Math.round(MODEL_BYTES / 1e6)} MB diunduh sekali. Di HP, video beberapa menit bisa butuh beberapa menit juga. Bahasa Indonesia kadang salah dengar, jadi periksa teksnya sebelum dirender.`,
                `The AI (Whisper) runs on your device; a ±${Math.round(MODEL_BYTES / 1e6)} MB model is downloaded once. On a phone, a few minutes of video can take a few minutes. Check the text before rendering: it can mishear words.`,
              )}
            </p>

            {segments && segments.length > 0 && (
              <>
                <Segmented label={t('Kata per layar', 'Words per screen')} value={style.perScreen} options={[1, 2, 3].map((n) => ({ value: n as 1 | 2 | 3, label: String(n) }))} onChange={(v) => set({ perScreen: v })} />
                <Segmented
                  label={t('Huruf', 'Font')}
                  value={style.font}
                  options={[
                    { value: 'sans', label: 'Sans' },
                    { value: 'rounded', label: 'Rounded' },
                    { value: 'serif', label: 'Serif' },
                    { value: 'mono', label: 'Mono' },
                  ]}
                  onChange={(v) => set({ font: v })}
                />
                <Segmented
                  label={t('Posisi', 'Position')}
                  value={style.position}
                  options={[
                    { value: 'top', label: t('Atas', 'Top') },
                    { value: 'middle', label: t('Tengah', 'Middle') },
                    { value: 'bottom', label: t('Bawah', 'Bottom') },
                  ]}
                  onChange={(v) => set({ position: v })}
                />
                <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                  {t('Ukuran', 'Size')}: {style.size}%
                  <input type="range" min={3} max={14} step={0.5} value={style.size} onChange={(e) => set({ size: +e.target.value })} className="w-full" />
                </label>
                <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                  {t('Garis tepi', 'Outline')}: {style.outline}%
                  <input type="range" min={0} max={25} value={style.outline} onChange={(e) => set({ outline: +e.target.value })} className="w-full" />
                </label>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    {t('Warna', 'Color')}
                    <input type="color" value={style.color} onChange={(e) => set({ color: e.target.value })} className="h-8 w-10 rounded border bg-transparent" />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    {t('Sorotan', 'Highlight')}
                    <input type="color" value={style.accent} onChange={(e) => set({ accent: e.target.value })} className="h-8 w-10 rounded border bg-transparent" />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={style.highlight} onChange={(e) => set({ highlight: e.target.checked })} />
                  {t('Sorot kata yang sedang diucapkan', 'Highlight the spoken word')}
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={style.upper} onChange={(e) => set({ upper: e.target.checked })} />
                  {t('HURUF BESAR', 'UPPERCASE')}
                </label>
                <Button className="w-full" disabled={busy} onClick={() => void render()}>
                  <Download />
                  {t('Unduh video bercaption (MP4)', 'Download captioned video (MP4)')}
                </Button>
                <Button variant="outline" className="w-full" disabled={busy} onClick={saveSrt}>
                  <FileText />
                  {t('Unduh SRT', 'Download SRT')}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
