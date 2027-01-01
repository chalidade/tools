import { useEffect, useState, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import { useT } from '@/lib/i18n'

/** Something with a play head: the stem mixer, the slowed + reverb player, a piano roll. */
export interface Transport {
  readonly duration: number
  readonly time: number
  play(): Promise<void>
  pause(): void
  seek(time: number): void
  dispose(): void
}

/** Play state and position of a transport, followed frame by frame while it plays. */
export function useTransport(player: Transport) {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)

  useEffect(() => () => player.dispose(), [player])
  useEffect(() => {
    if (!playing) return
    let frame = 0
    const tick = () => {
      const now = player.time
      setTime(now)
      if (now >= player.duration) {
        player.pause()
        player.seek(0)
        setTime(0)
        return setPlaying(false)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, player])

  return {
    playing,
    time,
    toggle() {
      if (playing) {
        player.pause()
        setPlaying(false)
      } else {
        setPlaying(true)
        player.play().catch(() => setPlaying(false))
      }
    },
    seek(to: number) {
      player.seek(to)
      setTime(player.time)
    },
  }
}

/** m:ss, or h:mm:ss for an hour and more. */
export function clock(s: number) {
  const n = Math.floor(s)
  const mm = Math.floor(n / 60) % 60
  const ss = String(n % 60).padStart(2, '0')
  return n >= 3600 ? `${Math.floor(n / 3600)}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`
}

interface PlayerBarProps {
  title: string
  /** After the clock: tempo, key… */
  info?: ReactNode
  playing: boolean
  time: number
  duration: number
  onToggle: () => void
  onSeek: (time: number) => void
}

/** Title, clock, seek slider and one round play button. */
export function PlayerBar({ title, info, playing, time, duration, onToggle, onSeek }: PlayerBarProps) {
  const t = useT()
  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-background p-3 pl-4 sm:p-4">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
          <span className="font-mono text-xs tabular-nums">
            {clock(time)} / {clock(duration)}
          </span>
          {info}
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={time}
          aria-label={t('Posisi lagu', 'Song position')}
          aria-valuetext={clock(time)}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="mt-3 block w-full accent-[var(--brand-2)]"
        />
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-label={playing ? t('Jeda', 'Pause') : t('Putar', 'Play')}
        className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-brand text-brand-ink transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95"
      >
        {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-px fill-current" />}
      </button>
    </div>
  )
}
