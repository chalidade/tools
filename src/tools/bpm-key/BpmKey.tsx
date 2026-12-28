import { useEffect, useRef, useState } from 'react'
import { Activity, Hand, Music2, RotateCcw, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { pc } from '@/lib/music'
import { getLang, tr, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { camelot, decodeToMono, type Analysis } from './analyze'
import { analyzeInWorker, bpmText, keyName, keyShort, noteIn, STEADY, usesFlats } from './names'

const MAX_BYTES = 200 * 1024 * 1024

type Phase = { kind: 'idle' } | { kind: 'busy'; label: string } | { kind: 'done'; result: Analysis; file: File; url: string }

/** The seven chords that belong to the key, I … vii°. */
function diatonic(tonic: number, minor: boolean) {
  const flats = usesFlats(tonic, minor)
  const steps = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]
  const kinds = minor ? ['m', 'dim', '', 'm', 'm', '', ''] : ['', 'm', 'm', '', '', 'm', 'dim']
  return steps.map((s, i) => noteIn(tonic + s, flats) + kinds[i])
}

export default function BpmKey() {
  const t = useT()
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const [error, setError] = useState('')
  /** ×½ / ×2 the user picked, for songs felt at another tempo. */
  const [factor, setFactor] = useState(1)

  /** Tempo tapped by hand, when the detected one is not what the ear hears. */
  const [tapped, setTapped] = useState<number | null>(null)
  const taps = useRef<number[]>([])

  function tap() {
    const now = performance.now()
    // A pause of two seconds starts a new count; the last 12 taps are averaged.
    if (now - (taps.current.at(-1) ?? 0) > 2000) taps.current = []
    taps.current = [...taps.current, now].slice(-12)
    const n = taps.current.length
    if (n >= 4) setTapped((60000 * (n - 1)) / (now - taps.current[0]))
  }

  const url = phase.kind === 'done' ? phase.url : ''
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  async function run(file: File) {
    setError('')
    setFactor(1)
    setTapped(null)
    taps.current = []
    // The whole file is decoded in memory (about 20 MB per minute of stereo audio), so refuse the absurd.
    if (file.size > MAX_BYTES)
      return setError(tr('File terlalu besar — maksimal 200 MB.', 'The file is too big — 200 MB at most.'))
    setPhase({ kind: 'busy', label: t('Membaca audio…', 'Reading the audio…') })
    try {
      let samples: Float32Array
      try {
        samples = await decodeToMono(file)
      } catch {
        throw new Error(
          tr(
            'Browser ini tidak bisa membaca file itu. Coba MP3, M4A, WAV, OGG, atau video MP4.',
            "This browser can't read that file. Try MP3, M4A, WAV, OGG or an MP4 video.",
          ),
        )
      }
      if (samples.length < 8 * 11025)
        throw new Error(tr('Audio terlalu pendek — minimal sekitar 8 detik.', 'The audio is too short — about 8 seconds at least.'))
      setPhase({ kind: 'busy', label: t('Menganalisis ketukan dan nada…', 'Analysing beat and pitch…') })
      const result = await analyzeInWorker(samples)
      setPhase({ kind: 'done', result, file, url: URL.createObjectURL(file) })
    } catch (e) {
      setPhase({ kind: 'idle' })
      setError(e instanceof Error && e.message ? e.message : tr('Analisis gagal.', 'The analysis failed.'))
    }
  }

  if (phase.kind !== 'done')
    return (
      <div className="space-y-4">
        <FileDrop
          accept="audio/*,video/mp4,video/webm,.mp3,.m4a,.wav,.ogg,.opus,.flac"
          label={t('Tarik file lagu ke sini', 'Drop a song here')}
          busyLabel={phase.kind === 'busy' ? phase.label : undefined}
          onFiles={([f]) => void run(f)}
        />
        {error && <ErrorNote message={error} />}
        <p className="text-sm text-muted-foreground">
          {t(
            'MP3, M4A, WAV, OGG, FLAC, atau video MP4. Lagu dianalisis di perangkatmu — tidak di-upload.',
            'MP3, M4A, WAV, OGG, FLAC or an MP4 video. The song is analysed on your device — never uploaded.',
          )}
        </p>
      </div>
    )

  const { result } = phase
  const bpm = tapped ?? result.bpm * factor
  const steady = result.bpmConfidence >= STEADY
  const { tonic, minor } = result.key
  const relative = minor ? { tonic: pc(tonic + 3), minor: false } : { tonic: pc(tonic - 3), minor: true }
  const others = result.keys.slice(1, 3)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
        <p className="min-w-0 truncate text-sm font-medium">{phase.file.name}</p>
        <Button variant="outline" size="sm" onClick={() => setPhase({ kind: 'idle' })}>
          <RotateCcw /> {t('Lagu lain', 'Another song')}
        </Button>
        <audio src={phase.url} controls className="w-full" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border bg-card p-6 shadow-xs sm:p-8">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer className="size-4" /> {t('Tempo', 'Tempo')}
          </p>
          <p className="mt-3 text-6xl font-semibold tracking-tight tabular-nums">
            {bpm ? bpmText(bpm) : '–'}
            <span className="ml-2 text-xl text-muted-foreground">BPM</span>
          </p>
          <p className={cn('mt-2 text-sm', steady || tapped ? 'text-muted-foreground' : 'text-amber-600 dark:text-amber-400')}>
            {tapped
              ? t('Tempo dari ketukanmu.', 'Tempo from your taps.')
              : steady
                ? t('Ketukan terdengar jelas.', 'A clear, steady beat.')
                : t(
                    'Ketukannya kurang jelas (tempo bebas atau tanpa drum) — anggap perkiraan.',
                    'The beat is not very clear (free time or no drums) — treat it as a guess.',
                  )}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">{t('Terasa lebih lambat/cepat?', 'Feels slower/faster?')}</span>
            {[0.5, 1, 2].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFactor(f)
                  setTapped(null)
                  taps.current = []
                }}
                className={cn(
                  'rounded-full border px-3 py-1 font-mono text-xs transition-colors',
                  !tapped && factor === f ? 'border-transparent bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {f === 0.5 ? '½×' : `${f}×`} {Math.round(result.bpm * f)}
              </button>
            ))}
            {/* Pointer down, not click: a tap counts the moment the finger lands. */}
            <button
              type="button"
              onPointerDown={tap}
              onKeyDown={(e) => {
                if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return
                e.preventDefault()
                tap()
              }}
              title={t('Ketuk minimal 4 kali mengikuti lagu', 'Tap at least 4 times along with the song')}
              className="inline-flex touch-manipulation items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-muted-foreground transition-colors select-none hover:text-foreground active:border-brand-2 active:text-foreground"
            >
              <Hand className="size-3.5" /> {t('Ketuk sendiri', 'Tap to correct')}
            </button>
          </div>
          {bpm > 0 && (
            <a
              href={pageUrl('metronome', getLang(), `bpm=${Math.round(bpm)}`)}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand-2 hover:underline"
            >
              <Activity className="size-4" /> {t('Buka di Metronom', 'Open in Metronome')}
            </a>
          )}
        </section>

        <section className="rounded-3xl border bg-card p-6 shadow-xs sm:p-8">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Music2 className="size-4" /> {t('Kunci lagu', 'Key')}
          </p>
          <p className="mt-3 text-5xl font-semibold tracking-tight">{keyName(tonic, minor)}</p>
          <p className="mt-2 font-mono text-sm text-muted-foreground">
            Camelot {camelot(tonic, minor)} · {t('relatif', 'relative')} {keyName(relative.tonic, relative.minor)}
          </p>
          {others.length > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              {t('Kemungkinan lain', 'Could also be')}: {others.map((k) => keyShort(k.tonic, k.minor)).join(', ')}
            </p>
          )}
          <div className="mt-5">
            <p className="text-xs text-muted-foreground">{t('Chord yang cocok di kunci ini', 'Chords that fit this key')}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {diatonic(tonic, minor).map((c) => (
                <span key={c} className="rounded-lg border bg-background px-2.5 py-1 font-mono text-sm">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      <p className="text-sm text-muted-foreground">
        {t(
          'Tempo diambil dari 2 menit di tengah lagu; kunci dari seluruh lagu. Lagu yang berganti kunci atau tempo di tengah akan menunjukkan yang paling dominan.',
          'Tempo is read from two minutes in the middle of the song; the key from the whole song. A song that changes key or tempo midway shows the dominant one.',
        )}
      </p>
    </div>
  )
}
