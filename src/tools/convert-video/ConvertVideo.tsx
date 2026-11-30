import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Sparkles, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard, SizeResult } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { formatDuration, formatSize, hasWebCodecs, isCanceled, isOutOfMemory, NoEncoderError, probeMedia, type MediaInfo } from '@/lib/media'
import { useRoute } from '@/lib/route'
import { canCopy, convertVideo, OUTPUTS, targetSize, TooBigError, type Quality, type Resolution, type VideoOut } from './convert'

type Status = { kind: 'idle' } | { kind: 'reading' } | { kind: 'ready'; info: MediaInfo } | { kind: 'error'; message: string }

/** Landing pages (variantOf convert-video) open with their output picked. */
const VARIANT_OUT: Record<string, VideoOut> = {
  'mov-to-mp4': 'mp4',
  'mkv-to-mp4': 'mp4',
  'webm-to-mp4': 'mp4',
  'mp4-to-webm': 'webm',
}
const QUALITY_OPTIONS: { value: Quality; label: readonly [string, string] }[] = [
  { value: 'high', label: ['Tinggi', 'High'] },
  { value: 'medium', label: ['Sedang', 'Medium'] },
  { value: 'low', label: ['Kecil', 'Small'] },
]

const extOf = (name: string) => name.match(/\.([^.]+)$/)?.[1]?.toLowerCase() ?? ''

export default function ConvertVideo() {
  const t = useT()
  const route = useRoute()
  const preset = VARIANT_OUT[route.slug]
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [file, setFile] = useState<File | null>(null)
  const [out, setOut] = useState<VideoOut>(preset ?? 'mp4')
  const [resolution, setResolution] = useState<Resolution>(0)
  const [quality, setQuality] = useState<Quality>('high')
  const [keepAudio, setKeepAudio] = useState(true)
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const [result, setResult] = useState<{ blob: Blob; out: VideoOut } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const [resultUrl, setResultUrl] = useState<string>()

  useEffect(() => {
    const url = result ? URL.createObjectURL(result.blob) : undefined
    setResultUrl(url)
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
        message: t(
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
      // Converting to the format it already is in does nothing: suggest another.
      if (!preset) setOut(extOf(next.name) === 'mp4' ? 'webm' : 'mp4')
      setResolution(0)
      setStatus({ kind: 'ready', info })
    } catch {
      setStatus({
        kind: 'error',
        message: t(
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
      const blob = await convertVideo(
        file,
        info,
        { out, resolution, quality, keepAudio },
        (progress) => setJob((j) => (j ? { ...j, progress } : j)),
        (cancel) => (cancelRef.current = cancel),
      )
      setResult({ blob, out })
    } catch (e) {
      if (isCanceled(e)) return
      setError(
        e instanceof NoEncoderError
          ? t(
              `Browser ini tidak bisa membuat video ${OUTPUTS[out].label} di perangkat ini. Coba format lain, atau Chrome/Edge terbaru.`,
              `This browser can't make ${OUTPUTS[out].label} video on this device. Try another format, or the latest Chrome/Edge.`,
            )
          : e instanceof TooBigError
            ? t(
                'Video ini terlalu besar untuk memori browser dan ruang penyimpanan tidak cukup. Kosongkan ruang disk atau pilih resolusi lebih kecil.',
                "This video is too big for the browser's memory and there isn't enough storage. Free up disk space or pick a smaller resolution.",
              )
            : isOutOfMemory(e)
              ? t('Memori browser habis. Coba resolusi lebih kecil.', 'The browser ran out of memory. Try a smaller resolution.')
              : t(
                  'Gagal mengonversi video. File mungkin rusak atau memakai format yang tidak didukung.',
                  "Couldn't convert the video. The file may be damaged or use an unsupported format.",
                ),
      )
    } finally {
      setJob(null)
      cancelRef.current = null
    }
  }

  if (status.kind === 'ready' && file) {
    const { info } = status
    const v = info.video!
    const busy = job !== null
    const short = Math.min(v.width, v.height)
    const resolutionOptions: { value: Resolution; label: string }[] = [
      { value: 0, label: `${t('Asli', 'Original')} (${short}p)` },
      ...([1080, 720, 480, 360] as const).filter((r) => r < short).map((r) => ({ value: r, label: `${r}p` })),
    ]
    const copy = canCopy(info, out, resolution)
    const size = targetSize(v.width, v.height, resolution)
    const change = (fn: () => void) => {
      fn()
      setResult(null)
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="truncate font-medium">{file.name}</p>
            <p className="font-mono text-[13px] text-muted-foreground">
              {formatSize(file.size)} · {formatDuration(info.duration)} · {v.width}×{v.height} · {v.codec ?? '?'}
              {info.audio ? ` + ${info.audio.codec ?? '?'}` : ''}
            </p>
          </div>
          <Button variant="ghost" disabled={busy} onClick={() => setStatus({ kind: 'idle' })}>
            <RotateCcw />
            {t('Video lain', 'Another video')}
          </Button>
        </div>

        <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
          <Segmented
            label={t('Ubah ke', 'Convert to')}
            value={out}
            options={(Object.keys(OUTPUTS) as VideoOut[]).map((k) => ({ value: k, label: OUTPUTS[k].label }))}
            disabled={busy}
            onChange={(x) => change(() => setOut(x))}
          />
          <Segmented
            label={t('Resolusi', 'Resolution')}
            value={resolution}
            options={resolutionOptions}
            disabled={busy}
            onChange={(x) => change(() => setResolution(x))}
          />
          {!copy && (
            <Segmented
              label={t('Kualitas', 'Quality')}
              value={quality}
              options={QUALITY_OPTIONS.map((o) => ({ value: o.value, label: t(...o.label) }))}
              disabled={busy}
              onChange={(x) => change(() => setQuality(x))}
            />
          )}
          {info.audio && (
            <Segmented
              label="Audio"
              value={keepAudio ? 'keep' : 'drop'}
              options={[
                { value: 'keep', label: t('Pertahankan', 'Keep') },
                { value: 'drop', label: t('Hapus suara', 'Remove sound') },
              ]}
              disabled={busy}
              onChange={(x) => change(() => setKeepAudio(x === 'keep'))}
            />
          )}
          <div className="ml-auto flex items-center gap-4">
            <p className="max-w-56 text-right text-xs text-muted-foreground">
              {copy
                ? t('Codec cocok: video disalin tanpa encode ulang — cepat dan kualitas sama persis.', 'Codecs fit: the video is copied without re-encoding — fast and identical quality.')
                : t(`Di-encode ulang ke ${size.width}×${size.height}.`, `Re-encoded at ${size.width}×${size.height}.`)}
            </p>
            <Button onClick={() => void run(info)} disabled={busy}>
              <Sparkles />
              {t(`Ubah ke ${OUTPUTS[out].label}`, `Convert to ${OUTPUTS[out].label}`)}
            </Button>
          </div>
        </div>

        {job && (
          <ProgressCard
            label={t('Mengonversi video…', 'Converting video…')}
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
          <SizeResult before={file.size} after={result.blob.size}>
            <p className="text-xs text-muted-foreground">
              {OUTPUTS[result.out].label} {size.width}×{size.height}
              {keepAudio && info.audio ? '' : t(', tanpa suara', ', no sound')}
            </p>
            <Button onClick={() => downloadBlob(result.blob, file.name.replace(/\.[^.]+$/, '') + '.' + OUTPUTS[result.out].ext)}>
              <Download />
              {t('Unduh video', 'Download video')}
            </Button>
          </SizeResult>
        )}
        {result && resultUrl && result.out !== 'mkv' && result.out !== 'mov' && (
          <video src={resultUrl} controls className="aspect-video w-full rounded-2xl bg-black" />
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
          'MP4, MOV, WebM, MKV → MP4, WebM, MOV, MKV. Diproses di perangkatmu — tidak di-upload.',
          'MP4, MOV, WebM, MKV → MP4, WebM, MOV, MKV. Processed on your device — nothing is uploaded.',
        )}
      </p>
      {status.kind === 'error' && <ErrorNote message={status.message} />}
    </div>
  )
}
