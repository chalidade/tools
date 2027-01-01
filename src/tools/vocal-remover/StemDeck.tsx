// The listening side: one player bar for the whole song and, once it is
// separated, a card per stem (volume, solo, mute, save) that all follow it.

import { memo, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AudioLines, Download, Drum, Guitar, Headphones, Loader2, Mic2, Music2, Volume2, VolumeX, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Waveform } from '@/components/tool/MediaRange'
import { PlayerBar, useTransport } from '@/components/tool/PlayerBar'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { stemLabel, type Stem } from './stems'
import { peaksOf, StemMixer, type Track } from './mixer'

const ICONS: Record<Stem, LucideIcon> = { vocals: Mic2, instrumental: Music2, drums: Drum, bass: Guitar, other: AudioLines }

/** The clock redraws the deck many times a second; the waveforms only change with their stem. */
const Wave = memo(Waveform)

/** Before separating: which parts will come out. */
export function StemPreview({ stems }: { stems: Stem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {stems.map((stem) => {
        const Icon = ICONS[stem]
        return (
          <li key={stem} className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-3 py-6 text-center">
            <Icon className="size-6 text-muted-foreground" />
            <span className="text-sm font-medium">{stemLabel(stem)}</span>
          </li>
        )
      })}
    </ul>
  )
}

interface Level {
  volume: number
  muted: boolean
  solo: boolean
}
const FULL: Level = { volume: 1, muted: false, solo: false }

interface DeckProps {
  title: string
  /** Under the title, before the clock: tempo and key. */
  info?: ReactNode
  /** One track (the original) or the stems. Pass a new `key` when these change. */
  tracks: (Track & { stem?: Stem })[]
  /** Which save is running, if any: a stem, 'mix' or 'all'. */
  saving?: string | null
  onSaveStem?: (stem: Stem) => void
  /** Saves what is heard now: each track with its level, 0–1. */
  onSaveMix?: (levels: number[]) => void
  onSaveAll?: () => void
  format?: string
  children?: ReactNode
}

export function StemDeck({ title, info, tracks, saving = null, onSaveStem, onSaveMix, onSaveAll, format, children }: DeckProps) {
  const t = useT()
  const [mixer] = useState(() => new StemMixer(tracks))
  const { playing, time, toggle, seek } = useTransport(mixer)
  const [levels, setLevels] = useState<Record<string, Level>>(() => Object.fromEntries(tracks.map((x) => [x.id, FULL])))
  const duration = mixer.duration
  const stems = tracks.filter((x): x is Track & { stem: Stem } => !!x.stem)
  const peaks = useMemo(() => Object.fromEntries(tracks.map((x) => [x.id, x.stem ? peaksOf(x.buffer, 96) : []])), [tracks])

  const anySolo = Object.values(levels).some((l) => l.solo)
  const heard = (id: string) => {
    const l = levels[id]
    return (anySolo ? l.solo : !l.muted) ? l.volume : 0
  }
  useEffect(() => {
    for (const { id } of tracks) mixer.setLevel(id, heard(id))
  })

  const change = (id: string, part: Partial<Level>) => setLevels((all) => ({ ...all, [id]: { ...all[id], ...part } }))
  const silent = tracks.every((x) => heard(x.id) === 0)
  const untouched = tracks.every((x) => heard(x.id) === 1)

  return (
    <div className="space-y-3">
      <PlayerBar title={title} info={info} playing={playing} time={time} duration={duration} onToggle={toggle} onSeek={seek} />

      {stems.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {stems.map(({ id, stem }, i) => {
            const Icon = ICONS[stem]
            const level = levels[id]
            const on = heard(id) > 0
            const name = stemLabel(stem)
            return (
              <div key={id} role="group" aria-label={name} className="rise-in min-w-0 rounded-2xl border bg-background p-4" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-center gap-2.5">
                  <Icon className={cn('size-5 shrink-0', on ? 'text-brand-2' : 'text-muted-foreground')} />
                  <p className={cn('min-w-0 flex-1 truncate text-sm font-medium', !on && 'text-muted-foreground')}>{name}</p>
                  <button
                    type="button"
                    aria-pressed={level.solo}
                    onClick={() => change(id, { solo: !level.solo })}
                    title={t('Dengarkan ini saja', 'Hear only this')}
                    className={cn(
                      'inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs transition-colors',
                      level.solo ? 'border-transparent bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Headphones className="size-3.5" /> Solo
                  </button>
                </div>

                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  onClick={(e) => {
                    const box = e.currentTarget.getBoundingClientRect()
                    seek(((e.clientX - box.left) / box.width) * duration)
                  }}
                  className={cn('relative mt-3 block h-12 w-full transition-opacity', !on && 'opacity-35')}
                >
                  <span className="absolute inset-0 opacity-35">
                    <Wave peaks={peaks[id]} />
                  </span>
                  <span className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - (time / duration) * 100}% 0 0)` }}>
                    <Wave peaks={peaks[id]} />
                  </span>
                </button>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={level.muted}
                    aria-label={t(`Bisukan ${name}`, `Mute ${name}`)}
                    onClick={() => change(id, { muted: !level.muted })}
                    className="-ml-1.5 grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {level.muted || level.volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={level.muted ? 0 : level.volume}
                    aria-label={t(`Volume ${name}`, `${name} volume`)}
                    onChange={(e) => change(id, { volume: Number(e.target.value), muted: false })}
                    className="min-w-0 flex-1 accent-[var(--brand-2)]"
                  />
                  <Button size="sm" variant="outline" disabled={saving !== null} onClick={() => onSaveStem?.(stem)} aria-label={t(`Unduh ${name}`, `Download ${name}`)}>
                    {saving === stem ? <Loader2 className="animate-spin" /> : <Download />}
                    {format}
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {stems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={saving !== null} onClick={onSaveAll}>
            {saving === 'all' ? <Loader2 className="animate-spin" /> : <Download />}
            {t('Unduh semua (.zip)', 'Download all (.zip)')}
          </Button>
          {children}
          {/* With every stem at full volume the mix is just the original song. */}
          <Button
            variant="outline"
            disabled={saving !== null || silent || untouched}
            onClick={() => onSaveMix?.(tracks.map((x) => heard(x.id)))}
            title={untouched ? t('Ubah volume, bisukan, atau solo dulu', 'Change a volume, mute or solo first') : undefined}
          >
            {saving === 'mix' ? <Loader2 className="animate-spin" /> : <Download />}
            {t('Unduh campuran ini', 'Download this mix')}
          </Button>
        </div>
      )}
    </div>
  )
}
