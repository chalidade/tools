import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Sparkles, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard, SizeResult } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { useRoute } from '@/lib/route'
import {
  formatDuration,
  formatSize,
  hasWebCodecs,
  isOutOfMemory,
  NoEncoderError,
  probeMedia,
  type MediaInfo,
} from '@/lib/media'
import {
  compressVideo,
  estimateSize,
  lowersFps,
  planForSize,
  sizeProblem,
  targetFps,
  targetSize,
  TooBigError,
  type FrameRate,
  type Level,
  type Resolution,
} from './compress'

type Status =
  { kind: 'idle' } | { kind: 'reading' } | { kind: 'ready'; info: MediaInfo } | { kind: 'error'; message: string }

const LEVEL_OPTIONS: { value: Level; label: readonly [string, string] }[] = [
  { value: 'light', label: ['Ringan', 'Light'] },
  { value: 'medium', label: ['Sedang', 'Medium'] },
  { value: 'strong', label: ['Kuat', 'Strong'] },
]
const AUDIO_OPTIONS: { value: 'keep' | 'drop'; label: readonly [string, string] }[] = [
  { value: 'keep', label: ['Pertahankan', 'Keep'] },
  { value: 'drop', label: ['Hapus suara', 'Remove sound'] },
]

type Mode = 'level' | 'target'
/** Target sizes in MB: Discord free (10), WhatsApp's old limit that forms still use (16), email (25). */
const TARGETS = [10, 16, 25, 50, 100] as const
const VARIANT_TARGET: Record<string, number> = {
  'compress-video-whatsapp': 16,
  'compress-video-10mb': 10,
  'compress-video-16mb': 16,
  'compress-video-25mb': 25,
}
const MB = 1024 * 1024

export default function CompressVideo() {
  const t = useT()
  const route = useRoute()
  const [mode, setMode] = useState<Mode>(() => (VARIANT_TARGET[route.slug] ? 'target' : 'level'))
  const [targetMb, setTargetMb] = useState<number>(() => VARIANT_TARGET[route.slug] ?? 16)
  const [customMb, setCustomMb] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [file, setFile] = useState<File | null>(null)
  const [level, setLevel] = useState<Level>('medium')
  const [resolution, setResolution] = useState<Resolution>(720)
  const [fps, setFps] = useState<FrameRate>(0)
  const [keepAudio, setKeepAudio] = useState(true)
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const [urls, setUrls] = useState<{ source?: string; result?: string }>({})

  // Object URLs for the two <video> previews, released when replaced.
  useEffect(() => {
    const source = file ? URL.createObjectURL(file) : undefined
    setUrls((u) => ({ ...u, source }))
    return () => {
      if (source) URL.revokeObjectURL(source)
    }
  }, [file])
  useEffect(() => {
    const url = result ? URL.createObjectURL(result) : undefined
    setUrls((u) => ({ ...u, result: url }))
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [result])

  async function open(next: File) {
    setResult(null)
    setError(null)
    if (!hasWebCodecs()) {
      setStatus({
        kind: 'error',
        message:
          t(
            'Browser ini belum mendukung WebCodecs untuk mengolah video. Pakai Chrome, Edge, Safari 16.4+, atau Firefox 130+.',
            "This browser doesn't support WebCodecs for processing video yet. Use Chrome, Edge, Safari 16.4+, or Firefox 130+.",
          ),
      })
      return
    }
    setFile(next)
    setStatus({ kind: 'reading' })
    try {
      const info = await probeMedia(next)
      if (!info.video) throw new Error('no video')
      // Default to 720p when the video is larger than that, otherwise keep its size.
      setResolution(Math.min(info.video.width, info.video.height) > 720 ? 720 : 0)
      setFps(0)
      setStatus({ kind: 'ready', info })
    } catch {
      setStatus({
        kind: 'error',
        message:
          t(
            'Video tidak bisa dibaca. Format yang didukung: MP4, MOV, WebM, MKV. Format lama seperti AVI atau WMV belum didukung.',
            "Couldn't read the video. Supported formats: MP4, MOV, WebM, MKV. Older formats like AVI or WMV aren't supported yet.",
          ),
      })
    }
  }

  async function run(info: MediaInfo) {
    if (!file) return
    setResult(null)
    setError(null)
    setJob({ progress: 0, startedAt: Date.now() })
    try {
      const progress = (p: number) => setJob((j) => (j ? { ...j, progress: p } : j))
      const started = (cancel: () => void) => (cancelRef.current = cancel)
      if (mode === 'target') {
        const budget = targetMb * MB
        const plan = planForSize(info, budget, keepAudio, fps)
        if (!plan) throw new Error('budget')
        const opts = { level, resolution: plan.resolution, fps, keepAudio, videoBitrate: plan.videoBitrate, audioBitrate: plan.audio || undefined }
        let blob = await compressVideo(file, info, opts, progress, started)
        // Encoders overshoot now and then: one more pass with the bitrate scaled down to fit.
        if (blob.size > budget) {
          setJob({ progress: 0, startedAt: Date.now() })
          blob = await compressVideo(file, info, { ...opts, videoBitrate: Math.floor(plan.videoBitrate * (budget / blob.size) * 0.92) }, progress, started)
        }
        setResult(blob)
      } else setResult(await compressVideo(file, info, { level, resolution, fps, keepAudio }, progress, started))
    } catch (e) {
      if ((e as Error)?.name === 'ConversionCanceledError' || /cancel/i.test(String(e))) return
      setError(
        (e as Error)?.message === 'budget'
          ? t(
              `Video ini terlalu panjang untuk muat di ${targetMb} MB dengan gambar yang masih layak. Potong videonya dulu (Potong Video & Audio) atau pilih ukuran lebih besar.`,
              `This video is too long to fit in ${targetMb} MB and still look watchable. Trim it first (Trim Video & Audio) or pick a bigger size.`,
            )
          : e instanceof NoEncoderError
          ? t(
              'Browser ini tidak bisa meng-encode video di perangkat ini. Coba Chrome atau Edge versi terbaru.',
              "This browser can't encode video on this device. Try the latest Chrome or Edge.",
            )
          : e instanceof TooBigError
            ? tooBigMessage(e.reason)
            : isOutOfMemory(e)
              ? t(
                  'Memori browser habis karena hasilnya terlalu besar. Coba resolusi atau frame rate lebih rendah, kualitas Kuat, atau potong videonya dulu.',
                  'The browser ran out of memory because the result is too large. Try a lower resolution or frame rate, Strong quality, or trim the video first.',
                )
              : t(
              'Gagal mengompres video. File mungkin rusak atau memakai format yang tidak didukung.',
              "Couldn't compress the video. The file may be damaged or use an unsupported format.",
            ),
      )
    } finally {
      setJob(null)
      cancelRef.current = null
    }
  }

  function tooBigMessage(reason: TooBigError['reason']) {
    return reason === 'no-space'
      ? t(
          'Ruang penyimpanan untuk situs ini tidak cukup untuk hasil sebesar ini. Kosongkan ruang disk, atau pilih resolusi/frame rate lebih rendah atau kualitas Kuat supaya hasilnya lebih kecil.',
          "There isn't enough storage for this site to hold a result this large. Free up disk space, or pick a lower resolution/frame rate or Strong quality for a smaller result.",
        )
      : t(
          'Hasilnya terlalu besar untuk diproses di memori browser ini. Pakai Chrome, Edge, Firefox, atau Safari 26+ (bisa menulis hasil langsung ke disk), atau pilih resolusi/frame rate lebih rendah atau kualitas Kuat.',
          'The result is too large to process in this browser\'s memory. Use Chrome, Edge, Firefox or Safari 26+ (they can write the result straight to disk), or pick a lower resolution/frame rate or Strong quality.',
        )
  }

  if (status.kind === 'ready' && file) {
    const { info } = status
    const v = info.video!
    const busy = job !== null
    const short = Math.min(v.width, v.height)
    const resolutionOptions: { value: Resolution; label: string }[] = [
      { value: 0, label: `${t('Asli', 'Original')} (${short}p)` },
      ...([1080, 720, 480] as const).filter((r) => r < short).map((r) => ({ value: r, label: `${r}p` })),
    ]
    const sourceFps = Math.round(v.fps || 30)
    const fpsOptions: { value: FrameRate; label: string }[] = [
      { value: 0, label: `${t('Asli', 'Original')} (${sourceFps})` },
      ...([30, 24, 15] as const).filter((f) => lowersFps(v.fps || 30, f)).map((f) => ({ value: f, label: String(f) })),
    ]
    const plan = mode === 'target' ? planForSize(info, targetMb * MB, keepAudio, fps) : null
    const out = targetSize(v.width, v.height, plan ? plan.resolution : resolution)
    // Rough size estimate: video bitrate + audio, over the duration.
    const estimate = mode === 'target' ? targetMb * MB : estimateSize(info, { level, resolution, fps, keepAudio })
    const problem = sizeProblem(Math.min(estimate, file.size))

    return (
      <div className="space-y-6">
        <div className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          {urls.source && (
            <video src={urls.source} controls muted className="aspect-video w-full rounded-xl bg-black" />
          )}
          <div className="flex flex-col justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{file.name}</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {[
                  [t('Ukuran', 'Size'), formatSize(file.size)],
                  [t('Durasi', 'Duration'), formatDuration(info.duration)],
                  [t('Resolusi', 'Resolution'), `${v.width}×${v.height}`],
                  ['Frame rate', `${Math.round(v.fps)} fps`],
                  ['Bitrate', v.bitrate ? `${(v.bitrate / 1e6).toFixed(1)} Mbps` : '—'],
                  ['Audio', info.audio ? `${info.audio.codec ?? '?'} · ${info.audio.channels} ch` : t('tidak ada', 'none')],
                ].map(([k, val]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className="font-mono text-[13px]">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Button variant="ghost" className="self-start" disabled={busy} onClick={() => setStatus({ kind: 'idle' })}>
              <RotateCcw />
              {t('Video lain', 'Another video')}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
          <Segmented
            label={t('Cara kompres', 'How to compress')}
            value={mode}
            options={[
              { value: 'level', label: t('Pilih kualitas', 'Pick quality') },
              { value: 'target', label: t('Target ukuran', 'Target size') },
            ]}
            disabled={busy}
            onChange={(m) => {
              setMode(m)
              setResult(null)
            }}
          />
          {mode === 'target' ? (
            <>
              <Segmented
                label={t('Maksimal', 'At most')}
                value={customMb ? -1 : targetMb}
                options={TARGETS.map((mb) => ({ value: mb as number, label: `${mb} MB` }))}
                disabled={busy}
                onChange={(mb) => {
                  setTargetMb(mb)
                  setCustomMb('')
                  setResult(null)
                }}
              />
              <label className="space-y-2">
                <span className="block text-xs font-medium text-muted-foreground">{t('Atau isi sendiri (MB)', 'Or type it (MB)')}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  placeholder="8"
                  value={customMb}
                  disabled={busy}
                  onChange={(e) => {
                    setCustomMb(e.target.value)
                    const mb = Number(e.target.value)
                    if (mb >= 1) setTargetMb(mb)
                    setResult(null)
                  }}
                  className="h-9 w-24 rounded-lg border bg-background px-3 text-sm"
                />
              </label>
            </>
          ) : (
            <>
              <Segmented
                label={t('Kualitas', 'Quality')}
                value={level}
                options={LEVEL_OPTIONS.map((o) => ({ value: o.value, label: t(...o.label) }))}
                disabled={busy}
                onChange={setLevel}
              />
              <Segmented
                label={t('Resolusi', 'Resolution')}
                value={resolution}
                options={resolutionOptions}
                disabled={busy}
                onChange={setResolution}
              />
            </>
          )}
          {fpsOptions.length > 1 && (
            <Segmented
              label={t('Frame rate (fps)', 'Frame rate (fps)')}
              value={fps}
              options={fpsOptions}
              disabled={busy}
              onChange={setFps}
            />
          )}
          {info.audio && (
            <Segmented
              label="Audio"
              value={keepAudio ? 'keep' : 'drop'}
              options={AUDIO_OPTIONS.map((o) => ({ value: o.value, label: t(...o.label) }))}
              disabled={busy}
              onChange={(v) => setKeepAudio(v === 'keep')}
            />
          )}
          <div className="ml-auto flex items-center gap-4">
            <p className="text-right text-xs text-muted-foreground">
              {mode === 'target' && file.size <= targetMb * MB ? (
                t(`Video ini sudah di bawah ${targetMb} MB.`, `This video is already under ${targetMb} MB.`)
              ) : mode === 'target' && !plan ? (
                t(`Terlalu panjang untuk ${targetMb} MB — potong dulu atau pilih ukuran lebih besar.`, `Too long for ${targetMb} MB — trim it or pick a bigger size.`)
              ) : (
                <>
                  {t('Hasil', 'Output')} {out.width}×{out.height} · {Math.round(targetFps(info, fps))} fps
                  <br />
                  {mode === 'target' ? t('maksimal', 'at most') : t('perkiraan', 'estimated')}{' '}
                  <span className="font-mono text-foreground">{mode === 'target' ? '' : '~'}{formatSize(Math.min(estimate, file.size))}</span>
                </>
              )}
            </p>
            <Button
              onClick={() => void run(info)}
              disabled={busy || problem !== null || (mode === 'target' && (!plan || file.size <= targetMb * MB))}
            >
              <Sparkles />
              {mode === 'target' ? t(`Kompres ke ${targetMb} MB`, `Compress to ${targetMb} MB`) : t('Kompres', 'Compress')}
            </Button>
          </div>
        </div>

        {problem && !error && <ErrorNote message={tooBigMessage(problem)} />}

        {job && (
          <ProgressCard
            label={t('Mengompres video…', 'Compressing video…')}
            progress={job.progress}
            startedAt={job.startedAt}
            action={
              <Button variant="outline" size="sm" onClick={() => cancelRef.current?.()}>
                <Square />
                {t('Batalkan', 'Cancel')}
              </Button>
            }
          />
        )}

        {result && (
          <SizeResult before={file.size} after={result.size}>
            <p className="text-xs text-muted-foreground">
              {result.size < file.size
                ? `MP4 ${out.width}×${out.height} · ${Math.round(targetFps(info, fps))} fps${keepAudio && info.audio ? '' : t(', tanpa suara', ', no sound')} — ${t('bisa diputar di hampir semua perangkat.', 'plays on almost any device.')}`
                : t(
                    'Video ini sudah sangat ringkas; hasilnya tidak lebih kecil. Coba kualitas Kuat atau resolusi lebih rendah.',
                    "This video is already very compact; the result isn't any smaller. Try Strong quality or a lower resolution.",
                  )}
            </p>
            {result.size < file.size && (
              <Button onClick={() => downloadBlob(result, file.name.replace(/\.[^.]+$/, '') + tr('-kompres', '-compressed') + '.mp4')}>
                <Download />
                {t('Unduh video', 'Download video')}
              </Button>
            )}
          </SizeResult>
        )}
        {result && urls.result && result.size < file.size && (
          <video src={urls.result} controls className="aspect-video w-full rounded-2xl bg-black" />
        )}

        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <FileDrop
        accept="video/*,.mkv,.mov"
        label={t('Tarik video ke sini', 'Drop a video here')}
        busyLabel={status.kind === 'reading' ? t(`Membaca ${file?.name}…`, `Reading ${file?.name}…`) : undefined}
        onFiles={([f]) => void open(f)}
      />
      <p className="text-center text-xs text-muted-foreground">
        {t(
          'MP4, MOV, WebM, MKV. Diproses dengan encoder video bawaan perangkatmu — tidak di-upload.',
          "MP4, MOV, WebM, MKV. Processed with your device's built-in video encoder — nothing is uploaded.",
        )}
      </p>
      {status.kind === 'error' && <ErrorNote message={status.message} />}
    </div>
  )
}
