import { useEffect, useRef, useState } from 'react'
import { Download, Music2, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { AUDIO_OUTPUTS, formatDuration, formatSize, hasWebCodecs, isCanceled, NoEncoderError, probeMedia, type AudioOut, type MediaInfo } from '@/lib/media'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { detectKey } from './detect'
import { shiftPitch } from './pitch'
import { MAX_SEMITONES, MIN_SEMITONES, shiftAll, shiftedKey, wavBlob } from './shift'

type Status = { kind: 'idle' } | { kind: 'reading' } | { kind: 'ready'; info: MediaInfo } | { kind: 'error'; message: string }
type Key = { tonic: number; minor: boolean }

const OUT_OPTIONS: { value: AudioOut; label: string }[] = [
  { value: 'mp3', label: 'MP3' },
  { value: 'm4a', label: 'M4A' },
  { value: 'wav', label: 'WAV' },
]
const PRESETS = [-5, -2, -1, 1, 2, 5]
const PREVIEW_SECONDS = 20
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

export default function UbahNada() {
  const t = useT()
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [file, setFile] = useState<File | null>(null)
  const [semitones, setSemitones] = useState(2)
  const [out, setOut] = useState<AudioOut>('mp3')
  const [key, setKey] = useState<Key | null>(null)
  const [preview, setPreview] = useState<{ url: string; busy: boolean; semitones: number } | null>(null)
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const excerpt = useRef<{ planes: Float32Array[]; rate: number } | null>(null)
  const generation = useRef(0)

  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result])
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview.url)), [preview])

  async function open(next: File) {
    setError(null)
    setResult(null)
    setPreview(null)
    setKey(null)
    excerpt.current = null
    const mine = ++generation.current
    if (!hasWebCodecs()) {
      setStatus({
        kind: 'error',
        message: t(
          'Browser ini belum mendukung WebCodecs. Pakai Chrome, Edge, Safari 16.4+, atau Firefox 130+.',
          "This browser doesn't support WebCodecs yet. Use Chrome, Edge, Safari 16.4+, or Firefox 130+.",
        ),
      })
      return
    }
    setFile(next)
    setStatus({ kind: 'reading' })
    try {
      const info = await probeMedia(next)
      if (!info.audio) throw new Error('no audio')
      setStatus({ kind: 'ready', info })
      // Original key (best effort) and an excerpt for the preview, in the background.
      detectKey(next)
        .then((k) => mine === generation.current && setKey(k))
        .catch(() => {})
      loadExcerpt(next, info, mine).catch(() => {})
    } catch {
      setStatus({
        kind: 'error',
        message: t(
          'File tidak bisa dibaca atau tidak punya suara. Didukung: MP3, M4A, WAV, OGG, FLAC, atau video.',
          "Couldn't read the file, or it has no audio. Supported: MP3, M4A, WAV, OGG, FLAC, or a video.",
        ),
      })
    }
  }

  async function loadExcerpt(f: File, info: MediaInfo, mine: number) {
    const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await f.arrayBuffer())
    if (mine !== generation.current) return
    const from = Math.max(0, Math.floor(((info.duration - PREVIEW_SECONDS) / 2) * decoded.sampleRate))
    const to = Math.min(decoded.length, from + PREVIEW_SECONDS * decoded.sampleRate)
    excerpt.current = {
      rate: decoded.sampleRate,
      planes: Array.from({ length: Math.min(2, decoded.numberOfChannels) }, (_, c) => decoded.getChannelData(c).slice(from, to)),
    }
  }

  async function makePreview() {
    setPreview((p) => ({ url: p?.url ?? '', busy: true, semitones }))
    // Wait for the excerpt if it is still decoding.
    for (let i = 0; i < 100 && !excerpt.current; i++) await new Promise((r) => setTimeout(r, 100))
    const ex = excerpt.current
    if (!ex) {
      setPreview(null)
      setError(t('Pratinjau tidak bisa dibuat untuk file ini, tapi menyimpan tetap bisa.', "A preview can't be made for this file, but saving still works."))
      return
    }
    await new Promise((r) => setTimeout(r)) // let the "busy" state paint
    const url = URL.createObjectURL(wavBlob(shiftAll(ex.planes, ex.rate, semitones), ex.rate))
    setPreview({ url, busy: false, semitones })
  }

  async function run(info: MediaInfo) {
    if (!file) return
    setError(null)
    setResult(null)
    setJob({ progress: 0, startedAt: Date.now() })
    try {
      const blob = await shiftPitch(file, info, semitones, out, (progress) => setJob((j) => (j ? { ...j, progress } : j)), (cancel) => (cancelRef.current = cancel))
      setResult({ blob, url: URL.createObjectURL(blob) })
    } catch (e) {
      if (isCanceled(e)) return
      setError(
        e instanceof NoEncoderError
          ? t('Browser ini tidak bisa meng-encode format itu. Coba WAV, atau Chrome/Edge terbaru.', "This browser can't encode that format. Try WAV, or the latest Chrome/Edge.")
          : t('Gagal mengubah nada. File mungkin rusak atau formatnya belum didukung.', "Couldn't change the pitch. The file may be damaged or its format isn't supported yet."),
      )
    } finally {
      setJob(null)
      cancelRef.current = null
    }
  }

  if (status.kind === 'ready' && file) {
    const { info } = status
    const busy = job !== null
    const ext = AUDIO_OUTPUTS[out].ext
    const words = { major: t('mayor', 'major'), minor: 'minor' }
    const name = `${file.name.replace(/\.[^.]+$/, '')}_${semitones > 0 ? '+' : ''}${semitones}.${ext}`
    const stale = !preview || preview.semitones !== semitones

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="truncate font-medium">{file.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatDuration(info.duration)} · {formatSize(file.size)} · {t('hasil', 'output')} .{ext}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void run(info)} disabled={busy || semitones === 0}>
              <Music2 />
              {t('Simpan', 'Save')} {signed(semitones)} {t('semiton', 'semitones')}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => setStatus({ kind: 'idle' })}>
              <RotateCcw />
              {t('File lain', 'Another file')}
            </Button>
          </div>
        </div>

        <div className="space-y-5 rounded-2xl border bg-card p-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Geser nada (semiton)', 'Shift pitch (semitones)')}</p>
            <p className="text-4xl font-semibold tracking-tight">{signed(semitones)}</p>
            <input
              type="range"
              min={MIN_SEMITONES}
              max={MAX_SEMITONES}
              step={1}
              value={semitones}
              aria-label={t('Semiton', 'Semitones')}
              onChange={(e) => setSemitones(Number(e.target.value))}
              className="w-full accent-[var(--brand-2)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={semitones === s}
                  onClick={() => setSemitones(s)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 font-mono text-sm',
                    semitones === s ? 'border-brand-2/60 bg-brand-2/10 text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {signed(s)}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('Tempo dan durasi tetap sama. Rentang −12 sampai +12 (satu oktaf).', 'Tempo and length stay the same. Range −12 to +12 (one octave).')}
            </p>
          </div>

          {key ? (
            <p className="rounded-xl border px-3 py-2 text-sm">
              {t('Kunci asal', 'Original key')}: <span className="font-medium">{shiftedKey(key.tonic, key.minor, 0, words)}</span> →{' '}
              {t('kunci baru', 'new key')}: <span className="font-medium">{shiftedKey(key.tonic, key.minor, semitones, words)}</span>
              <span className="block text-xs text-muted-foreground">{t('Perkiraan dari Deteksi BPM & Kunci Lagu.', 'An estimate from BPM & Key Detection.')}</span>
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {t('Kunci asal lagu belum dikenali (atau masih dianalisis).', "The song's original key isn't known (or is still being analysed).")}
            </p>
          )}

          <Segmented label={t('Format hasil', 'Output format')} value={out} options={OUT_OPTIONS} disabled={busy} onChange={setOut} />
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" disabled={busy || preview?.busy || semitones === 0} onClick={() => void makePreview()}>
              {preview?.busy ? t('Menyiapkan…', 'Preparing…') : t('Pratinjau 20 detik', 'Preview 20 seconds')}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t('Bagian tengah lagu, dengan nada yang dipilih.', 'The middle of the song, at the chosen pitch.')}
            </p>
          </div>
          {preview?.url && !preview.busy && (
            <>
              <audio key={preview.url} src={preview.url} controls autoPlay className="w-full" />
              {stale && <p className="text-xs text-muted-foreground">{t('Nada sudah diubah — buat pratinjau lagi.', 'The pitch changed — make a new preview.')}</p>}
            </>
          )}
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
            <audio src={result.url} controls className="w-full" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {t('Hasil', 'Result')} {formatSize(result.blob.size)}
              </p>
              <Button onClick={() => downloadBlob(result.blob, name)}>
                <Download />
                {t('Unduh', 'Download')} .{ext}
              </Button>
            </div>
          </div>
        )}

        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <FileDrop
        accept="audio/*,video/*,.mkv,.flac,.m4a"
        label={t('Tarik lagu ke sini', 'Drop a song here')}
        busyLabel={status.kind === 'reading' ? `${t('Membuka', 'Opening')} ${file?.name}…` : undefined}
        onFiles={([f]) => void open(f)}
      />
      {status.kind === 'error' && <ErrorNote message={status.message} />}
    </div>
  )
}
