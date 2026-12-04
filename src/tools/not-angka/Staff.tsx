import { forwardRef } from 'react'
import type { Tune } from '@/lib/not-angka'
import { keySignature, noteValue, spell, type StaffNote } from './staff'

/*
 * One treble staff per line of music, with the numbered notation printed
 * above each note (song-book style). Measures wrap to the width; notes use
 * flags rather than beams, which keeps the drawing simple and still readable.
 */

const GAP = 10 // between staff lines
const E4 = 30 // diatonic step of the bottom line
const TOP = 46 // y of the top staff line within a system
const SYSTEM = 150
const LEFT = 70

const yOf = (step: number) => TOP + 4 * GAP - (step - E4) * (GAP / 2)

// Sharps/flats of the key signature on the treble staff (steps of each letter in the usual octave).
const SHARP_STEPS = [38, 35, 39, 36, 33, 37, 34]
const FLAT_STEPS = [34, 37, 33, 36, 32, 35, 31]

function Accidental({ x, y, a }: { x: number; y: number; a: number }) {
  return (
    <text x={x} y={y + 5} fontSize={18} textAnchor="middle" fontFamily="serif">
      {a > 0 ? '♯' : a < 0 ? '♭' : '♮'}
    </text>
  )
}

function Note({ n, x, active }: { n: StaffNote; x: number; active: boolean }) {
  const { kind, dot } = noteValue(n.beats)
  const color = active ? 'var(--brand-2-strong, #65a30d)' : 'currentColor'
  if (n.rest) {
    const y = TOP + 2 * GAP
    const glyph = { w: '𝄻', h: '𝄼', q: '𝄽', '8': '𝄾', '16': '𝄿' }[kind]
    return (
      <g fill={color}>
        {kind === 'w' || kind === 'h' ? (
          <rect x={x - 6} y={kind === 'w' ? TOP + GAP : TOP + 2 * GAP - 5} width={12} height={5} />
        ) : (
          <text x={x} y={y + 8} fontSize={26} textAnchor="middle" fontFamily="'Noto Music', 'Bravura', serif">
            {glyph}
          </text>
        )}
        {dot && <circle cx={x + 10} cy={y - 3} r={2} />}
      </g>
    )
  }
  const y = yOf(n.step)
  const up = n.step < 34 // below the middle line: stem up
  const ledgers: number[] = []
  for (let s = 28; s >= n.step; s -= 2) ledgers.push(s) // C4 and below
  for (let s = 40; s <= n.step; s += 2) ledgers.push(s) // A5 and above
  const hollow = kind === 'w' || kind === 'h'
  const stemX = up ? x + 5.5 : x - 5.5
  const stemEnd = up ? y - 34 : y + 34
  return (
    <g stroke={color} fill={color}>
      {ledgers.map((s) => (
        <line key={s} x1={x - 10} x2={x + 10} y1={yOf(s)} y2={yOf(s)} strokeWidth={1} />
      ))}
      {n.shown !== null && <Accidental x={x - 15} y={y} a={n.shown} />}
      <ellipse cx={x} cy={y} rx={6} ry={4.3} transform={`rotate(-20 ${x} ${y})`} fill={hollow ? 'none' : color} strokeWidth={hollow ? 1.6 : 0} />
      {kind !== 'w' && <line x1={stemX} x2={stemX} y1={y} y2={stemEnd} strokeWidth={1.3} />}
      {(kind === '8' || kind === '16') &&
        [0, 1].slice(0, kind === '16' ? 2 : 1).map((i) => (
          <path
            key={i}
            d={up ? `M${stemX} ${stemEnd + i * 7} q 10 8 6 20` : `M${stemX} ${stemEnd - i * 7} q 10 -8 6 -20`}
            fill="none"
            strokeWidth={1.6}
          />
        ))}
      {dot && <circle cx={x + 10} cy={n.step % 2 === 0 ? y - 3 : y} r={2} stroke="none" />}
    </g>
  )
}

export const Staff = forwardRef<SVGSVGElement, { tune: Tune; width: number; active?: number; showCipher?: boolean }>(function Staff({ tune, width, active = -1, showCipher = true }, ref) {
  const notes = spell(tune)
  const { sig } = keySignature(tune.key)
  const sigWidth = Math.abs(sig) * 9
  // Group into measures and lay them out in systems.
  const bars: StaffNote[][] = []
  for (const n of notes) (bars[n.bar] ??= []).push(n)
  const measures = bars.filter(Boolean)
  const unit = 30 // px per note, roughly
  const systems: StaffNote[][][] = [[]]
  let used = 0
  const start = LEFT + sigWidth + 24
  for (const m of measures) {
    const w = 18 + m.length * unit
    if (used + w > width - start && systems[systems.length - 1].length) {
      systems.push([])
      used = 0
    }
    systems[systems.length - 1].push(m)
    used += w
  }
  const height = systems.length * SYSTEM + 10

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="text-foreground">
      {systems.map((sys, si) => {
        const total = sys.reduce((n, m) => n + 18 + m.length * unit, 0)
        const scale = si < systems.length - 1 && total > 0 ? (width - start - 8) / total : 1
        let x = start
        return (
          <g key={si} transform={`translate(0 ${si * SYSTEM})`}>
            {[0, 1, 2, 3, 4].map((l) => (
              <line key={l} x1={10} x2={width - 8} y1={TOP + l * GAP} y2={TOP + l * GAP} stroke="currentColor" strokeWidth={1} />
            ))}
            <text x={18} y={TOP + 4 * GAP + 9} fontSize={58} fontFamily="'Noto Music', 'Bravura', serif" fill="currentColor">
              𝄞
            </text>
            {Array.from({ length: Math.abs(sig) }, (_, i) => (
              <Accidental key={i} x={LEFT + 4 + i * 9} y={yOf(sig > 0 ? SHARP_STEPS[i] : FLAT_STEPS[i])} a={sig > 0 ? 1 : -1} />
            ))}
            {si === 0 && (
              <g fontSize={18} fontWeight={700} textAnchor="middle" fill="currentColor" fontFamily="serif">
                <text x={start - 12} y={TOP + GAP * 2 - 2}>
                  {tune.meter[0]}
                </text>
                <text x={start - 12} y={TOP + GAP * 4 - 2}>
                  {tune.meter[1]}
                </text>
              </g>
            )}
            {sys.map((m, mi) => {
              const w = (18 + m.length * unit) * scale
              const step = (w - 18 * scale) / m.length
              const els = m.map((n, k) => {
                const nx = x + 9 * scale + step * (k + 0.5) + (si === 0 && mi === 0 ? 8 : 0)
                const c = tune.notes[n.index]
                return (
                  <g key={n.index}>
                    <Note n={n} x={nx} active={n.index === active} />
                    {showCipher && (
                      <g fill={n.index === active ? 'var(--brand-2-strong, #65a30d)' : 'currentColor'} textAnchor="middle" fontFamily="system-ui" fontWeight={600}>
                        <text x={nx} y={14} fontSize={15}>
                          {c.degree}
                        </text>
                        {c.accidental !== 0 && <line x1={nx - 5} y1={14} x2={nx + 5} y2={1} stroke="currentColor" strokeWidth={1.2} transform={c.accidental < 0 ? `scale(-1 1) translate(${-2 * nx} 0)` : undefined} />}
                        {Array.from({ length: Math.max(0, c.octave) }, (_, i) => (
                          <circle key={`u${i}`} cx={nx} cy={-1 - i * 4} r={1.6} />
                        ))}
                        {Array.from({ length: Math.max(0, -c.octave) }, (_, i) => (
                          <circle key={`d${i}`} cx={nx} cy={19 + i * 4} r={1.6} />
                        ))}
                        {c.beats < 1 && <line x1={nx - 6} x2={nx + 6} y1={21 + Math.max(0, -c.octave) * 4} y2={21 + Math.max(0, -c.octave) * 4} stroke="currentColor" />}
                        {c.beats < 0.5 && <line x1={nx - 6} x2={nx + 6} y1={24 + Math.max(0, -c.octave) * 4} y2={24 + Math.max(0, -c.octave) * 4} stroke="currentColor" />}
                      </g>
                    )}
                  </g>
                )
              })
              x += w
              return (
                <g key={mi}>
                  {els}
                  <line x1={x} x2={x} y1={TOP} y2={TOP + 4 * GAP} stroke="currentColor" strokeWidth={mi === sys.length - 1 && si === systems.length - 1 ? 3 : 1} />
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
})
