import { cn } from '@/lib/utils'

/** A not-angka digit with its octave dots above or below, like in a song book. */
export function CipherNote({ degree, octave = 0, accidental = 0, className }: { degree: number; octave?: number; accidental?: number; className?: string }) {
  const dots = (n: number) => (
    <span className="flex h-[0.35em] justify-center gap-[0.12em]" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="size-[0.18em] rounded-full bg-current" />
      ))}
    </span>
  )
  return (
    <span className={cn('inline-flex flex-col items-center leading-none', className)}>
      {dots(Math.max(0, octave))}
      <span className={cn('relative tabular-nums', accidental !== 0 && 'px-[0.05em]')}>
        {degree}
        {accidental !== 0 && (
          <span
            aria-hidden
            className={cn('absolute inset-0 m-auto h-[1.1em] w-[0.08em] bg-current', accidental > 0 ? 'rotate-[30deg]' : '-rotate-[30deg]')}
          />
        )}
      </span>
      {dots(Math.max(0, -octave))}
      <span className="sr-only">{octave > 0 ? ` (${octave}↑)` : octave < 0 ? ` (${-octave}↓)` : ''}</span>
    </span>
  )
}
