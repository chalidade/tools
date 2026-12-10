import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob, withExtension } from '@/lib/download'
import { audioMono, formatDuration, hasWebCodecs, isCanceled, NoEncoderError, probeMedia, type MediaInfo } from '@/lib/media'
import { useT } from '@/lib/i18n'
import { cutRanges } from './cut'
import { findCuts, loudness, RATE, removedLength, suggestThreshold, type Range } from './silence'

export default function HapusJeda() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [info, setInfo] = useState<MediaInfo | null>(null)
  const [db, setDb] = useState<Float32Array | null>(null)
  const [reading, setReading] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [threshold, setThreshold] = useState(-40)
  const [minDuration, setMinDuration] = useState(0.6)
  const [pad, setPad] = useState(0.15)
  /** Cuts the person switched off by tapping them (keyed by their start). */
  const [kept, setKept] = useState<Set<string>>(new Set())
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  async function open(files: File[]) {
    const f = files[0]
    setError(null)
    setDb(null)
    setKept(new Set())
    try {
      const i = await probeMedia(f)
      if (!i.audio) throw new Error('no audio')
      setFile(f)
      setInfo(i)
      setReading(0)
      const pcm = await audioMono(f, RATE, (p) => setReading(p))
      const d = loudness(pcm)
      setThreshold(suggestThreshold(d))
      setDb(d)
    } catch {
      setError(t('File ini tidak punya suara yang bisa dibaca browser.', "This file has no sound the browser can read."))
      setFile(null)
    } finally {
      setReading(null)
    }
  }

  const duration = info?.duration ?? 0
  const found = useMemo(() => (db ? findCuts(db, duration, { threshold, minDuration, pad }) : []), [db, duration, threshold, minDuration, pad])
  const key = (r: Range) => r[0].toFixed(2)
  const cuts = found.filter((r) => !kept.has(key(r)))
  const after = duration - removedLength(cuts)

  // Timeline: loudness bars, cuts in red, the threshold as a line.
  useEffect(() => {
    const c = canvasRef.current
    if (!c || !db) return
    const W = c.clientWidth * devicePixelRatio
    const H = 120 * devicePixelRatio
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    const y = (v: number) => H - ((Math.max(-70, v) + 70) / 70) * H
    const per = db.length / W
    ctx.fillStyle = getComputedStyle(c).color
    for (let x = 0; x < W; x++) {
      let m = -120
      for (let i = Math.floor(x * per); i < Math.floor((x + 1) * per); i++) m = Math.max(m, db[i])
      ctx.fillRect(x, y(m), 1, H - y(m))
    }
    for (const r of found) {
      const off = kept.has(key(r))
      ctx.fillStyle = off ? 'rgba(160,160,160,0.25)' : 'rgba(239,68,68,0.45)'
      ctx.fillRect((r[0] / duration) * W, 0, ((r[1] - r[0]) / duration) * W, H)
    }
    ctx.strokeStyle = 'rgba(239,68,68,0.9)'
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(0, y(threshold))
    ctx.lineTo(W, y(threshold))
    ctx.stroke()
  }, [db, found, kept, threshold, duration])

  function toggleAt(e: React.MouseEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    const at = ((e.clientX - r.left) / r.width) * duration
    const hit = found.find(([a, b]) => at >= a - 0.05 && at <= b + 0.05)
    if (!hit) return
    setKept((k) => {
      const n = new Set(k)
      if (n.has(key(hit))) n.delete(key(hit))
      else n.add(key(hit))
      return n
    })
  }

  async function run() {
    if (!file || !info) return
    setError(null)
    setJob({ progress: 0, startedAt: Date.now() })
    try {
      const blob = await cutRanges(file, cuts, duration, !!info.video, (p) => setJob((j) => (j ? { ...j, progress: p } : j)), (c) => (cancelRef.current = c))
      downloadBlob(blob, withExtension(file.name, info.video ? '-tanpa-jeda.mp4' : '-tanpa-jeda.m4a'))
    } catch (e) {
      if (isCanceled(e)) return
      if (e instanceof NoEncoderError) setError(t('Browser ini tidak bisa membuat file hasilnya. Coba Chrome atau Edge terbaru.', "This browser can't encode the result. Try the latest Chrome or Edge."))
      else setError(t('Gagal memotong file ini.', 'Could not cut this file.'))
    } finally {
      setJob(null)
      cancelRef.current = null
    }
  }

  if (!hasWebCodecs()) {
    return <ErrorNote message={t('Browser ini belum mendukung WebCodecs. Pakai Chrome, Edge, Safari 16.4+, atau Firefox 130+.', "This browser doesn't support WebCodecs yet. Use Chrome, Edge, Safari 16.4+, or Firefox 130+.")} />
  }

  const range = (label: string, value: string, v: number, on: (v: number) => void, min: number, max: number, step: number) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}: {value}
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => on(+e.target.value)} className="w-full" />
    </label>
  )

  return (
    <div className="space-y-6">
      <FileDrop
        accept="video/*,audio/*"
        label={file ? t('Ganti file', 'Change file') : t('Tarik video atau rekaman suara ke sini', 'Drop a video or voice recording here')}
        busyLabel={reading !== null ? t(`Membaca suara… ${Math.round(reading * 100)}%`, `Reading audio… ${Math.round(reading * 100)}%`) : undefined}
        onFiles={(f) => void open(f)}
      />
      {error && <ErrorNote message={error} />}

      {db && file && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-2xl border bg-card p-4">
            <canvas ref={canvasRef} onClick={toggleAt} className="h-[120px] w-full cursor-pointer text-muted-foreground/70" aria-label={t('Timeline jeda', 'Silence timeline')} />
            <p className="text-xs text-muted-foreground">
              {t(
                `${cuts.length} jeda akan dibuang (merah). Ketuk jeda untuk tetap menyimpannya. Garis putus-putus = ambang.`,
                `${cuts.length} pauses will be removed (red). Tap a pause to keep it. Dashed line = threshold.`,
              )}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {range(t('Ambang hening', 'Silence threshold'), `${threshold} dB`, threshold, setThreshold, -70, -10, 1)}
            {range(t('Jeda minimum', 'Minimum pause'), `${minDuration.toFixed(1)} ${t('dtk', 's')}`, minDuration, setMinDuration, 0.2, 3, 0.1)}
            {range(t('Sisakan jeda', 'Keep around speech'), `${pad.toFixed(2)} ${t('dtk', 's')}`, pad, setPad, 0, 0.5, 0.05)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4">
            <p className="font-mono text-sm">
              {formatDuration(duration)} → <span className="text-brand-2">{formatDuration(after)}</span>
              <span className="ml-2 text-muted-foreground">(−{formatDuration(duration - after)})</span>
            </p>
            {job ? (
              <div className="w-full sm:w-80">
                <ProgressCard
                  label={t('Memotong dan menyambung…', 'Cutting and joining…')}
                  progress={job.progress}
                  startedAt={job.startedAt}
                  action={
                    <Button variant="ghost" size="sm" onClick={() => cancelRef.current?.()}>
                      <X />
                      {t('Batal', 'Cancel')}
                    </Button>
                  }
                />
              </div>
            ) : (
              <Button disabled={!cuts.length} onClick={() => void run()}>
                <Download />
                {info?.video ? t('Unduh video tanpa jeda (MP4)', 'Download video without pauses (MP4)') : t('Unduh rekaman tanpa jeda (M4A)', 'Download recording without pauses (M4A)')}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
