import { useEffect, useRef, useState } from 'react'
import { Download, FileAudio, Loader2, RotateCcw, Split, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { camelot, toMono, type Analysis } from '@/tools/bpm-key/analyze'
import { analyzeInWorker, bpmText, keyName, STEADY } from '@/tools/bpm-key/names'
import { downloadBlob } from '@/lib/download'
import { formatDuration, formatSize, formatTime, NoEncoderError } from '@/lib/media'
import { useRoute } from '@/lib/route'
import { useT } from '@/lib/i18n'
import { mp3Blob, wavBlob } from './encode'
import { mixDown } from './mixer'
import { RATE } from './separate'
import { StemDeck, StemPreview } from './StemDeck'
import { MODE_STEMS, stemFile, type Mode, type Stem } from './stems'
import type { Backend, Reply, Request } from './worker'

type Quality = 2 | 4
type Format = 'mp3' | 'wav'
type Pair = [Float32Array, Float32Array]

const MAX_BYTES = 300 * 1024 * 1024

/** A phone, or a computer with little memory: shorter pieces, since the model needs about 2–3 GB and a phone's CPU is slow. */
function isSmallDevice() {
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return window.matchMedia('(pointer: coarse)').matches || (mem !== undefined && mem < 4)
}

/** Longest piece processed at once, in seconds. */
function maxSeconds(mode: Mode) {
  if (isSmallDevice()) return mode === 'two' ? 120 : 60
  return mode === 'two' ? 600 : 360
}

interface Song {
  /** Tells one opened song from the next, so the player starts afresh. */
  id: number
  file: File
  buffer: AudioBuffer
}

interface Result {
  id: number
  mode: Mode
  stems: { id: Stem; stem: Stem; buffer: AudioBuffer }[]
  from: number
  to: number
}

let nextId = 1

async function decodeStereo(file: File) {
  // decodeAudioData resamples to the context's rate: the model's 44.1 kHz.
  return new OfflineAudioContext(2, 1, RATE).decodeAudioData(await file.arrayBuffer())
}

function toBuffer(pair: Pair) {
  const buffer = new AudioBuffer({ length: pair[0].length, numberOfChannels: 2, sampleRate: RATE })
  pair.forEach((data, c) => buffer.copyToChannel(data as Float32Array<ArrayBuffer>, c))
  return buffer
}
const channels = (b: AudioBuffer): Pair => [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)]

/** Shorter than this there are too few beats to count. */
const MIN_ANALYSIS = 8

/** Tempo and key of the opened song: undefined while they are worked out, null when there are none. */
function useSongKey(buffer: AudioBuffer | undefined) {
  const [found, setFound] = useState<{ buffer: AudioBuffer; result: Analysis | null } | null>(null)
  useEffect(() => {
    if (!buffer) return
    let live = true
    void (async () => {
      let result: Analysis | null = null
      try {
        if (buffer.duration >= MIN_ANALYSIS) result = await analyzeInWorker(await toMono(buffer))
      } catch {
        // Only a nicety: the song separates without it.
      }
      if (live) setFound({ buffer, result })
    })()
    return () => {
      live = false
    }
  }, [buffer])
  return found && found.buffer === buffer ? found.result : undefined
}

export default function VocalRemover() {
  const t = useT()
  const route = useRoute()
  const [song, setSong] = useState<Song | null>(null)
  const [opening, setOpening] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>(route.slug === 'stem-splitter' ? 'four' : 'two')
  const [quality, setQuality] = useState<Quality>(2)
  const [format, setFormat] = useState<Format>('mp3')
  const [start, setStart] = useState(0)
  const [job, setJob] = useState<{ progress: number; startedAt: number; label: string } | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState('')
  const workerRef = useRef<Worker | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const analysis = useSongKey(song?.buffer)

  useEffect(() => () => workerRef.current?.terminate(), [])

  async function open(file: File) {
    setError('')
    setResult(null)
    if (file.size > MAX_BYTES) return setError(t('File terlalu besar — maksimal 300 MB.', 'The file is too big — 300 MB at most.'))
    setOpening(file.name)
    try {
      const buffer = await decodeStereo(file)
      setStart(0)
      setSong({ id: nextId++, file, buffer })
    } catch {
      setError(
        t(
          'Browser ini tidak bisa membaca file itu. Coba MP3, M4A, WAV, OGG, FLAC, atau video MP4.',
          "This browser can't read that file. Try MP3, M4A, WAV, OGG, FLAC or an MP4 video.",
        ),
      )
    } finally {
      setOpening(null)
    }
  }

  function run() {
    if (!song) return
    setError('')
    setResult(null)
    // On a phone the progress and the result are below the settings.
    if (window.matchMedia('(max-width: 1023px)').matches) stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const { buffer } = song
    const limit = maxSeconds(mode)
    const from = Math.min(start, Math.max(0, buffer.duration - limit))
    const to = Math.min(buffer.duration, from + limit)
    const a = Math.floor(from * RATE)
    const b = Math.floor(to * RATE)
    const [left, right] = channels(buffer).map((c) => c.slice(a, b))

    // One worker per page visit: the model stays loaded between runs.
    const worker = (workerRef.current ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }))
    const startedAt = Date.now()
    setJob({ progress: 0, startedAt, label: t('Menyiapkan model AI…', 'Preparing the AI model…') })
    const engineLabel = (backend: Backend) =>
      backend === 'webgpu' ? t('Memisahkan dengan GPU…', 'Separating on the GPU…') : t('Memisahkan dengan CPU…', 'Separating on the CPU…')
    const fail = (message: string) => {
      setJob(null)
      workerRef.current?.terminate()
      workerRef.current = null
      setError(message)
    }
    const failRun = (message: string) => {
      console.error('vocal-remover:', message)
      fail(
        /memory|alloc|OOM/i.test(message)
          ? t('Memori perangkat tidak cukup. Coba bagian yang lebih pendek atau mode Vokal + musik.', 'Not enough memory. Try a shorter part or the Vocals + music mode.')
          : t('Gagal memisahkan audio. Coba muat ulang halaman, lalu ulangi.', "Couldn't separate the audio. Reload the page and try again."),
      )
    }
    worker.onmessage = (e: MessageEvent<Reply>) => {
      const msg = e.data
      if (msg.type === 'loading') {
        const mb = msg.total ? ` ${Math.round(msg.loaded / 1e6)}/${Math.round(msg.total / 1e6)} MB` : ''
        setJob({ progress: 0, startedAt, label: t('Mengunduh model AI (sekali saja)…', 'Downloading the AI model (once)…') + mb })
      } else if (msg.type === 'progress') {
        setJob((j) => ({ progress: msg.done / msg.total, startedAt: msg.done === 0 ? Date.now() : (j?.startedAt ?? startedAt), label: engineLabel(msg.backend) }))
      } else if (msg.type === 'done') {
        try {
          const stems = MODE_STEMS[mode].map((stem) => ({ id: stem, stem, buffer: toBuffer(msg.stems[stem]!) }))
          setResult({ id: nextId++, mode, stems, from, to })
          setJob(null)
        } catch (err) {
          failRun(String((err as Error)?.message ?? err))
        }
      } else {
        failRun(msg.message)
      }
    }
    worker.onerror = () => fail(t('Model AI tidak bisa dimuat. Periksa koneksi, lalu coba lagi.', "The AI model couldn't load. Check your connection and try again."))
    const msg: Request = {
      type: 'run',
      left,
      right,
      overlap: quality,
      sources: mode === 'two' ? ['vocals'] : ['vocals', 'drums', 'bass', 'other'],
    }
    worker.postMessage(msg, [left.buffer, right.buffer])
  }

  function cancel() {
    // Stopping the worker stops a segment mid-run; the model comes back from the cache next time.
    workerRef.current?.terminate()
    workerRef.current = null
    setJob(null)
  }

  /** Runs one save at a time, `id` naming the button that shows it. */
  async function save(id: string, make: () => Promise<void>) {
    setError('')
    setSaving(id)
    try {
      await make()
    } catch (e) {
      setError(
        e instanceof NoEncoderError
          ? t('Browser ini tidak bisa membuat MP3. Pilih WAV.', "This browser can't make MP3. Pick WAV.")
          : format === 'mp3'
            ? t('Gagal menyimpan MP3. Coba WAV.', "Couldn't save the MP3. Try WAV.")
            : t('Gagal menyimpan. Coba bagian yang lebih pendek.', "Couldn't save. Try a shorter part."),
      )
    } finally {
      setSaving(null)
    }
  }

  const encode = async (pair: Pair) => {
    const wav = wavBlob(pair, RATE)
    return format === 'wav' ? wav : mp3Blob(wav, RATE)
  }
  const baseName = song?.file.name.replace(/\.[^.]+$/, '') ?? ''
  const fileName = (part: string) => `${baseName}-${part}.${format}`

  /** The song less its vocals: truer to the original than adding the other stems up. */
  function withoutVocals(original: AudioBuffer, r: Result) {
    const vocals = channels(r.stems.find((s) => s.stem === 'vocals')!.buffer)
    const at = Math.floor(r.from * RATE)
    return channels(original).map((data, c) => vocals[c].map((v, i) => data[at + i] - v)) as Pair
  }

  const saveStem = (original: AudioBuffer, r: Result, stem: Stem) =>
    save(stem, async () => {
      const found = r.stems.find((s) => s.stem === stem)
      downloadBlob(await encode(found ? channels(found.buffer) : withoutVocals(original, r)), fileName(stemFile(stem)))
    })

  const saveMix = (r: Result, levels: number[]) =>
    save('mix', async () => {
      const pair = mixDown(r.stems.map(({ buffer }, i) => ({ buffer, level: levels[i] })))
      downloadBlob(await encode(pair), fileName(t('campuran', 'mix')))
    })

  const saveAll = (r: Result) =>
    save('all', async () => {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (const { stem, buffer } of r.stems) zip.file(fileName(stemFile(stem)), await encode(channels(buffer)))
      // Audio does not shrink further, so it is stored as it is.
      downloadBlob(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `${baseName}-stems.zip`)
    })

  const busy = job !== null
  const limit = maxSeconds(mode)
  const duration = song?.buffer.duration ?? 0
  const lastStart = Math.max(0, Math.floor(duration - limit))
  const from = Math.min(start, lastStart)

  const chip = 'rounded-full border px-2 py-0.5 text-xs whitespace-nowrap'
  const unsure = !!analysis && analysis.bpmConfidence < STEADY
  const info = analysis ? (
    <>
      {analysis.bpm > 0 && (
        <span className={chip} title={unsure ? t('Ketukan kurang jelas, ini perkiraan', 'The beat is unclear, so this is a guess') : undefined}>
          {unsure && '± '}
          <span className="font-medium text-foreground">{bpmText(analysis.bpm)}</span> BPM
        </span>
      )}
      <span className={chip} title={t('Kunci lagu dan kode Camelot', 'Key and Camelot code')}>
        <span className="font-medium text-foreground">{keyName(analysis.key.tonic, analysis.key.minor)}</span> ·{' '}
        {camelot(analysis.key.tonic, analysis.key.minor)}
      </span>
    </>
  ) : analysis === undefined && duration >= MIN_ANALYSIS ? (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <Loader2 className="size-3 animate-spin" /> {t('Membaca BPM dan kunci…', 'Reading BPM and key…')}
    </span>
  ) : null

  // Settings on the left, listening on the right; on a phone one above the other.
  return (
    <div className="overflow-hidden rounded-3xl border bg-card lg:grid lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 p-4 max-lg:border-b sm:p-5 lg:border-r">
        {song ? (
          <div className="flex items-center gap-3 rounded-2xl border bg-background p-3">
            <FileAudio className="size-5 shrink-0 text-brand-2" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{song.file.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDuration(duration)} · {formatSize(song.file.size)}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy || saving !== null}
              onClick={() => {
                setSong(null)
                setResult(null)
                setError('')
              }}
            >
              <RotateCcw />
              {t('Ganti', 'Change')}
            </Button>
          </div>
        ) : (
          <FileDrop
            accept="audio/*,video/*,.mp3,.m4a,.flac,.wav,.ogg"
            label={t('Tarik lagu ke sini', 'Drop a song here')}
            busyLabel={opening ? `${t('Membuka', 'Opening')} ${opening}…` : undefined}
            onFiles={([f]) => void open(f)}
          />
        )}

        <Segmented
          label={t('Pisahkan jadi', 'Split into')}
          value={mode}
          disabled={busy}
          options={[
            { value: 'two', label: t('Vokal + musik', 'Vocals + music') },
            { value: 'four', label: t('4 stem', '4 stems') },
          ]}
          onChange={setMode}
        />
        <Segmented
          label={t('Kualitas', 'Quality')}
          value={quality}
          disabled={busy}
          options={[
            { value: 2, label: t('Cepat', 'Fast') },
            { value: 4, label: t('Teliti', 'Thorough') },
          ]}
          onChange={setQuality}
        />
        <Segmented
          label={t('Format unduhan', 'Download format')}
          value={format}
          disabled={saving !== null}
          options={[
            { value: 'mp3', label: 'MP3' },
            { value: 'wav', label: 'WAV' },
          ]}
          onChange={setFormat}
        />
        {duration > limit && (
          <div className="space-y-2">
            <label className="flex items-center justify-between text-sm font-medium" htmlFor="vr-start">
              <span>{t('Mulai dari', 'Start at')}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {formatTime(from)} – {formatTime(from + limit)}
              </span>
            </label>
            <input
              id="vr-start"
              type="range"
              min={0}
              max={lastStart}
              step={1}
              value={from}
              disabled={busy}
              onChange={(e) => setStart(Number(e.target.value))}
              className="w-full accent-[var(--brand-2)]"
            />
            <p className="text-xs text-muted-foreground">
              {t(
                `Di perangkat ini diproses paling lama ${formatDuration(limit)} sekali jalan, supaya memori cukup. Geser untuk memilih bagiannya.`,
                `This device processes up to ${formatDuration(limit)} at a time so memory holds out. Slide to pick the part.`,
              )}
            </p>
          </div>
        )}

        <div className="space-y-3 lg:mt-auto">
          <button
            type="button"
            onClick={run}
            disabled={!song || busy || saving !== null}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[0.875rem] bg-gradient-brand text-[15px] font-semibold tracking-tight text-brand-ink transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45"
          >
            <Split className="size-[18px]" />
            {t('Pisahkan', 'Separate')}
          </button>
          <p className="text-xs text-pretty text-muted-foreground">
            {t(
              'Model AI ±24 MB diunduh sekali, lalu berjalan di perangkatmu. Dengan GPU kira-kira sepanjang lagunya; tanpa GPU bisa beberapa kali lebih lama.',
              'The AI model (±24 MB) downloads once, then runs on your device. With a GPU it takes about as long as the song; without one, several times longer.',
            )}
          </p>
        </div>
      </div>

      <div ref={stageRef} className="flex min-w-0 scroll-mt-20 flex-col justify-center gap-4 p-4 sm:p-6">
        {song && result ? (
          <>
            {result.to - result.from < duration - 0.5 && (
              <p className="text-sm text-muted-foreground">
                {t('Bagian', 'Part')} {formatTime(result.from)} – {formatTime(result.to)}
              </p>
            )}
            <StemDeck
              key={result.id}
              title={song.file.name}
              info={info}
              tracks={result.stems}
              saving={saving}
              format={format.toUpperCase()}
              onSaveStem={(stem) => void saveStem(song.buffer, result, stem)}
              onSaveMix={(levels) => void saveMix(result, levels)}
              onSaveAll={() => void saveAll(result)}
            >
              {result.mode === 'four' && (
                <Button variant="outline" disabled={saving !== null} onClick={() => void saveStem(song.buffer, result, 'instrumental')}>
                  {saving === 'instrumental' ? <Loader2 className="animate-spin" /> : <Download />}
                  {t('Unduh tanpa vokal', 'Download without vocals')}
                </Button>
              )}
            </StemDeck>
            <p className="text-xs text-muted-foreground">
              {t(
                'Hasil terbaik untuk lagu studio. Gema vokal, paduan suara, atau suara yang mirip vokal (seruling, synth) bisa tersisa sedikit.',
                'Works best on studio recordings. Vocal reverb, choirs, or voice-like sounds (flutes, synths) may leave a little behind.',
              )}
            </p>
          </>
        ) : (
          <>
            {song && <SongDeck key={song.id} song={song} info={info} />}
            {job ? (
              <ProgressCard
                label={job.label}
                progress={job.progress}
                startedAt={job.startedAt}
                action={
                  <Button variant="ghost" size="sm" onClick={cancel}>
                    <Square />
                    {t('Batalkan', 'Cancel')}
                  </Button>
                }
              />
            ) : (
              <>
                <StemPreview stems={MODE_STEMS[mode]} />
                <p className="text-center text-sm text-balance text-muted-foreground">
                  {t(
                    'Setelah dipisah, semua bagian diputar serempak dan volumenya bisa diatur satu per satu.',
                    'Once separated, the parts play in step and each has its own volume.',
                  )}
                </p>
              </>
            )}
          </>
        )}
        {error && <ErrorNote message={error} />}
      </div>
    </div>
  )
}

/** The song as it was opened, before it is separated. */
function SongDeck({ song, info }: { song: Song; info: React.ReactNode }) {
  const [tracks] = useState(() => [{ id: 'song', buffer: song.buffer }])
  return <StemDeck title={song.file.name} info={info} tracks={tracks} />
}
