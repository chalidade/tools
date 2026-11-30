import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Download, Film, Plus, Scissors, Square, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { IconButton } from '@/components/tool/IconButton'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { formatDuration, formatSize, hasWebCodecs, isCanceled, NoEncoderError, probeMedia } from '@/lib/media'
import { useT } from '@/lib/i18n'
import { editVideo, outputSize, type Aspect, type ClipItem, type EditOptions, type Rotate } from './edit'

const ACCEPT = 'video/*,.mkv,.mov'
const ROTATIONS: { value: Rotate; label: string }[] = [
  { value: 0, label: '0°' },
  { value: 90, label: '90°' },
  { value: 180, label: '180°' },
  { value: 270, label: '270°' },
]

export default function EditVideo() {
  const t = useT()
  const ASPECT_OPTIONS: { value: Aspect; label: string }[] = [
    { value: 'original', label: t('Asli', 'Original') },
    { value: '1:1', label: '1:1' },
    { value: '16:9', label: '16:9' },
    { value: '9:16', label: '9:16' },
    { value: '4:3', label: '4:3' },
    { value: '4:5', label: '4:5' },
  ]
  const SOUND_OPTIONS: { value: 'keep' | 'mute'; label: string }[] = [
    { value: 'keep', label: t('Pertahankan', 'Keep') },
    { value: 'mute', label: t('Hapus suara', 'Remove audio') },
  ]
  const [clips, setClips] = useState<ClipItem[]>([])
  const [loading, setLoading] = useState(0)
  const [opts, setOpts] = useState<EditOptions>({ rotate: 0, aspect: 'original', mute: false })
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const [result, setResult] = useState<{ blob: Blob; url: string; duration: number; width: number; height: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const addRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result])

  async function add(files: File[]) {
    setError(null)
    if (!hasWebCodecs()) {
      setError(
        t(
          'Browser ini belum mendukung WebCodecs. Pakai Chrome, Edge, Safari 16.4+, atau Firefox 130+.',
          "This browser doesn't support WebCodecs yet. Use Chrome, Edge, Safari 16.4+, or Firefox 130+.",
        ),
      )
      return
    }
    setLoading((n) => n + files.length)
    const skipped: string[] = []
    for (const file of files) {
      try {
        const info = await probeMedia(file)
        if (!info.video) throw new Error('no video')
        setClips((prev) => [...prev, { id: crypto.randomUUID(), file, info }])
      } catch {
        skipped.push(file.name)
      } finally {
        setLoading((n) => n - 1)
      }
    }
    if (skipped.length)
      setError(`${skipped.join(', ')} ${t('dilewati: bukan video yang bisa dibaca.', 'skipped: not a readable video.')}`)
  }

  function move(id: string, by: number) {
    setClips((prev) => {
      const from = prev.findIndex((i) => i.id === id)
      const to = from + by
      if (to < 0 || to >= prev.length) return prev
      const next = [...prev]
      const [m] = next.splice(from, 1)
      next.splice(to, 0, m)
      return next
    })
  }

  async function run() {
    setError(null)
    setResult(null)
    setJob({ progress: 0, startedAt: Date.now() })
    try {
      const r = await editVideo(
        clips,
        opts,
        (progress) => setJob((j) => (j ? { ...j, progress } : j)),
        (cancel) => (cancelRef.current = cancel),
      )
      setResult({ ...r, url: URL.createObjectURL(r.blob) })
    } catch (e) {
      if (isCanceled(e) || (e as Error)?.message === 'canceled') return
      setError(
        e instanceof NoEncoderError
          ? t(
              'Browser ini tidak bisa meng-encode hasilnya. Coba Chrome atau Edge terbaru.',
              "This browser can't encode the result. Try the latest Chrome or Edge.",
            )
          : t('Gagal memproses video. File mungkin rusak atau formatnya belum didukung.', "Couldn't process the video. The file may be damaged or its format isn't supported yet."),
      )
    } finally {
      setJob(null)
      cancelRef.current = null
    }
  }

  const busy = job !== null
  const set = <K extends keyof EditOptions>(k: K, v: EditOptions[K]) => setOpts((o) => ({ ...o, [k]: v }))

  if (!clips.length) {
    return (
      <div className="space-y-6">
        <FileDrop
          accept={ACCEPT}
          multiple
          label={t('Tarik satu atau beberapa video ke sini', 'Drop one or more videos here')}
          busyLabel={loading ? t(`Membaca ${loading} file…`, `Reading ${loading} file${loading === 1 ? '' : 's'}…`) : undefined}
          onFiles={(f) => void add(f)}
        />
        <p className="text-center text-xs text-muted-foreground">
          {t('MP4, MOV, WebM, atau MKV. Beberapa video digabung berurutan jadi satu MP4.', 'MP4, MOV, WebM, or MKV. Several videos are joined in order into one MP4.')}
        </p>
        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  const size = outputSize(clips[0].info.video!, opts)
  const total = clips.reduce((n, c) => n + c.info.duration, 0)
  const name = `${clips[0].file.name.replace(/\.[^.]+$/, '')}-${t('edit', 'edited')}.mp4`

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">
            {clips.length} {t('klip', clips.length === 1 ? 'clip' : 'clips')} · {formatDuration(total)}
          </p>
          <p className="text-sm text-muted-foreground">
            {loading ? t(`Membaca ${loading} file lagi…`, `Reading ${loading} more file${loading === 1 ? '' : 's'}…`) : `${t('Hasil', 'Output')} MP4 · ${size.width}×${size.height}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void run()} disabled={busy || loading > 0}>
            <Scissors />
            {clips.length > 1 ? t('Gabung & simpan', 'Join & export') : t('Proses', 'Process')}
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => addRef.current?.click()}>
            <Plus />
            {t('Tambah klip', 'Add clip')}
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => setClips([])}>
            <Trash2 />
            {t('Mulai ulang', 'Start over')}
          </Button>
          <input
            ref={addRef}
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            onChange={(e) => {
              const picked = Array.from(e.target.files ?? [])
              e.target.value = ''
              if (picked.length) void add(picked)
            }}
          />
        </div>
      </div>

      <ol className="divide-y overflow-hidden rounded-2xl border bg-card">
        {clips.map((c, i) => (
          <li key={c.id} className="flex items-center gap-3 px-3 py-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-gradient-brand font-mono text-xs font-medium text-brand-ink">
              {i + 1}
            </span>
            <Film className="size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{c.file.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDuration(c.info.duration)} · {c.info.video!.width}×{c.info.video!.height} · {formatSize(c.file.size)}
              </p>
            </div>
            <div className="flex">
              <IconButton label={t('Naik', 'Move up')} disabled={busy || i === 0} onClick={() => move(c.id, -1)}>
                <ChevronUp />
              </IconButton>
              <IconButton label={t('Turun', 'Move down')} disabled={busy || i === clips.length - 1} onClick={() => move(c.id, 1)}>
                <ChevronDown />
              </IconButton>
              <IconButton label={t('Hapus', 'Remove')} disabled={busy} onClick={() => setClips((prev) => prev.filter((p) => p.id !== c.id))}>
                <X />
              </IconButton>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
        <Segmented label={t('Putar', 'Rotate')} value={opts.rotate} options={ROTATIONS} disabled={busy} onChange={(v) => set('rotate', v)} />
        <Segmented label={t('Crop (rasio)', 'Crop (ratio)')} value={opts.aspect} options={ASPECT_OPTIONS} disabled={busy} onChange={(v) => set('aspect', v)} />
        {clips.some((c) => c.info.audio) && (
          <Segmented label={t('Suara', 'Audio')} value={opts.mute ? 'mute' : 'keep'} options={SOUND_OPTIONS} disabled={busy} onChange={(v) => set('mute', v === 'mute')} />
        )}
        <p className="basis-full text-xs text-muted-foreground">
          {t(
            'Crop memotong bagian tengah gambar sesuai rasio. Tanpa crop, klip yang rasionya beda dari klip pertama diberi pinggiran hitam. Video di-encode ulang ke MP4 (H.264 bila browser mendukung).',
            "Crop trims the centre of the picture to the ratio. With no crop, clips whose shape differs from the first get black bars. The video is re-encoded to MP4 (H.264 if your browser supports it).",
          )}
        </p>
      </div>

      {job && (
        <ProgressCard
          label={t('Memproses…', 'Processing…')}
          progress={job.progress}
          startedAt={job.startedAt}
          action={
            <Button variant="ghost" size="sm" onClick={() => cancelRef.current?.()}>
              <Square />
              {t('Batalkan', 'Cancel')}
            </Button>
          }
        />
      )}

      {result && (
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <video src={result.url} controls playsInline className="mx-auto max-h-[45vh] w-full rounded-xl bg-black" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {formatDuration(result.duration)} · {result.width}×{result.height} · {formatSize(result.blob.size)}
            </p>
            <Button onClick={() => downloadBlob(result.blob, name)}>
              <Download />
              {t('Unduh', 'Download')} .mp4
            </Button>
          </div>
        </div>
      )}

      {error && <ErrorNote message={error} />}
    </div>
  )
}
