import { useEffect, useRef, useState } from 'react'
import { AudioLines, Piano } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { Slider } from '@/components/tool/Slider'
import { SongPicker, SongShell, useSong, type OpenSong } from '@/components/tool/SongPanel'
import { useT } from '@/lib/i18n'
import type { Song } from '@/lib/midi'
import { toMono } from '@/tools/bpm-key/analyze'
import { STEADY } from '@/tools/bpm-key/names'
import { beatClock, track } from '@/tools/beat-finder/track'
import { MidiPane } from '@/tools/midi-editor/MidiPane'
import { RATE, type Found, type Settings } from './notes'
import type { Reply, Request } from './worker'

/** Pitch ranges people know by name, as MIDI numbers. */
const RANGES = { all: [21, 108], voice: [40, 84], guitar: [40, 88], bass: [28, 67] } as const
type Range = keyof typeof RANGES

const MAX_SECONDS = 15 * 60
const FRAME_MS = 256 / RATE * 1000

interface Tempo {
  bpm: number
  /** Seconds → beats along the song's own beat; null without a steady one. */
  at: ((t: number) => number) | null
}
const FREE: Tempo = { bpm: 120, at: null }

async function mono(song: OpenSong) {
  const ctx = new OfflineAudioContext(1, Math.ceil(song.buffer.duration * RATE), RATE)
  const src = ctx.createBufferSource()
  src.buffer = song.buffer
  src.connect(ctx.destination)
  src.start()
  return (await ctx.startRendering()).getChannelData(0)
}

export default function AudioToMidi() {
  const t = useT()
  const songs = useSong()
  const { song, error, setError } = songs
  const [sure, setSure] = useState(0.5)
  const [hold, setHold] = useState(0.7)
  const [shortest, setShortest] = useState(130)
  const [range, setRange] = useState<Range>('all')
  const [job, setJob] = useState<{ startedAt: number; progress: number } | null>(null)
  const [found, setFound] = useState<{ rev: number; notes: Found[] } | null>(null)
  const [tempo, setTempo] = useState<Tempo>(FREE)
  const [onBar, setOnBar] = useState(true)
  const worker = useRef<Worker | null>(null)

  const settings: Settings = {
    onset: sure,
    frame: 1 - hold,
    minFrames: Math.round(shortest / FRAME_MS),
    low: RANGES[range][0],
    high: RANGES[range][1],
  }

  function stop() {
    worker.current?.terminate()
    worker.current = null
    setJob(null)
  }
  useEffect(() => () => worker.current?.terminate(), [])

  async function start() {
    if (!song) return
    if (song.buffer.duration > MAX_SECONDS) return setError(t('Lagu terlalu panjang: maksimal 15 menit.', 'The song is too long: 15 minutes at most.'))
    stop()
    setError('')
    setFound(null)
    setJob({ startedAt: Date.now(), progress: 0 })
    const fail = () => {
      stop()
      setError(t('Gagal mendeteksi nada. Coba muat ulang halaman, atau pakai lagu yang lebih pendek.', "Couldn't detect the notes. Try reloading the page, or a shorter song."))
    }
    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.current = w
    w.onerror = fail
    w.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.type === 'progress') setJob((j) => j && { ...j, progress: data.p })
      else if (data.type === 'error') fail()
      else {
        setJob(null)
        setFound((f) => ({ rev: (f?.rev ?? 0) + 1, notes: data.notes }))
      }
    }
    try {
      // The tempo first, so the notes land on its grid; without a steady beat, 120.
      const beats = await track(await toMono(song.buffer)).catch(() => null)
      if (worker.current !== w) return
      if (beats && beats.confidence >= STEADY && beats.times.length > 8) {
        const { bpm, at } = beatClock(beats)
        // Nearly whole is whole: notes are placed in beats, so nothing drifts from it.
        const whole = Math.round(bpm)
        setTempo({ bpm: Math.abs(bpm - whole) < 0.05 ? whole : Math.round(bpm * 100) / 100, at })
      } else setTempo(FREE)
      const audio = await mono(song)
      if (worker.current !== w) return
      const msg: Request = { type: 'listen', audio, settings }
      w.postMessage(msg, [audio.buffer])
    } catch {
      if (worker.current === w) fail()
    }
  }

  // Sliders look through what the model already heard: no second run needed.
  const { onset, frame, minFrames, low, high } = settings
  const ready = found !== null
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => {
      const msg: Request = { type: 'notes', settings: { onset, frame, minFrames, low, high } }
      worker.current?.postMessage(msg)
    }, 200)
    return () => clearTimeout(timer)
    // `ready` is left out on purpose: the first result already used these settings.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onset, frame, minFrames, low, high])

  const { bpm } = tempo
  const at = (onBar && tempo.at) || ((sec: number) => (sec * bpm) / 60)
  const midi: Song | null = found && {
    bpm,
    programs: {},
    notes: found.notes.map((n) => ({ pitch: n.pitch, at: at(n.start), len: at(n.end) - at(n.start), vel: n.vel, ch: 0 })),
  }
  const pct = (v: number) => `${Math.round(v * 100)}%`

  return (
    <SongShell
      side={
        <>
          <SongPicker
            {...songs}
            disabled={job !== null}
            clear={() => {
              stop()
              setFound(null)
              songs.clear()
            }}
          />
          <Segmented
            label={t('Rentang nada', 'Note range')}
            value={range}
            options={[
              { value: 'all', label: t('Semua', 'All') },
              { value: 'voice', label: t('Vokal', 'Voice') },
              { value: 'guitar', label: t('Gitar', 'Guitar') },
              { value: 'bass', label: 'Bass' },
            ]}
            onChange={setRange}
          />
          <Slider label={t('Ketat memilih awal not', 'Strictness for note starts')} text={pct(sure)} min={0.1} max={0.95} step={0.05} value={sure} onChange={setSure} />
          <Slider label={t('Not ditahan', 'Hold notes')} text={pct(hold)} min={0.1} max={0.95} step={0.05} value={hold} onChange={setHold} />
          <Slider label={t('Not terpendek', 'Shortest note')} text={`${shortest} ms`} min={30} max={500} step={10} value={shortest} onChange={setShortest} />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={onBar} onChange={(e) => setOnBar(e.target.checked)} className="mt-0.5 size-4 accent-[var(--brand-2)]" />
            <span>
              {t('Paskan bar lagu ke grid', 'Line the song up with the bars')}
              <span className="block text-xs text-muted-foreground">
                {t('Not mengikuti ketukan lagu. Matikan kalau MIDI-nya harus berjalan persis bersama rekaman.', 'Notes follow the beat of the song. Turn off if the MIDI must run exactly along with the recording.')}
              </span>
            </span>
          </label>
          {found && (
            <p className="text-xs text-muted-foreground">
              {t('Mengubah pengaturan mencari ulang not dan mengganti hasil editanmu.', 'Changing a setting finds the notes again and replaces your edits.')}
            </p>
          )}
          <Button
            className="h-12 w-full rounded-[0.875rem] bg-gradient-brand text-[15px] font-semibold text-brand-ink lg:mt-auto"
            disabled={!song || job !== null || found !== null}
            onClick={() => void start()}
          >
            <Piano />
            {t('Ubah jadi MIDI', 'Convert to MIDI')}
          </Button>
        </>
      }
    >
      {job ? (
        <ProgressCard
          label={job.progress ? t('Mendengarkan nada…', 'Listening for notes…') : t('Menyiapkan…', 'Getting ready…')}
          progress={job.progress}
          startedAt={job.startedAt}
          action={
            <Button variant="outline" size="sm" onClick={stop}>
              {t('Batal', 'Cancel')}
            </Button>
          }
        />
      ) : midi && song && midi.notes.length ? (
        <MidiPane key={`${song.id}-${found!.rev}-${onBar}`} initial={midi} name={song.name} />
      ) : (
        !error && (
          <div className="mx-auto max-w-sm space-y-3 py-8 text-center text-sm text-muted-foreground">
            <AudioLines className="mx-auto size-8 text-brand-2" />
            <p>
              {midi
                ? t('Tidak ada not yang ditemukan. Turunkan ketatnya atau perluas rentang nada.', 'No notes found. Lower the strictness or widen the note range.')
                : t(
                    'Hasil paling rapi dari satu alat musik atau satu suara: piano, gitar, senandung. Untuk lagu penuh, pisahkan dulu vokal atau bass-nya dengan Stem Splitter. Drum tidak jadi not.',
                    'Cleanest with one instrument or one voice: piano, guitar, humming. For a full song, first pull out the vocals or bass with the Stem Splitter. Drums do not become notes.',
                  )}
            </p>
          </div>
        )
      )}
      {error && <ErrorNote message={error} />}
    </SongShell>
  )
}
