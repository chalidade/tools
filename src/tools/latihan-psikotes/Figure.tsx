import type { Fig } from './psikotes'

const DOTS: [number, number][] = [
  [-20, -20], [0, -20], [20, -20],
  [-20, 0], [0, 0], [20, 0],
  [-20, 20], [0, 20], [20, 20],
]

function polygon(sides: number, radius = 30) {
  return Array.from({ length: sides }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides
    return `${(radius * Math.cos(a)).toFixed(1)},${(radius * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}

/** One pattern figure, drawn in a 100×100 box with the current text colour. */
export function Figure({ fig, size = 64 }: { fig: Fig | null; size?: number }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className="rounded-lg border bg-background" aria-hidden="true">
      {fig === null && (
        <text textAnchor="middle" y="12" fontSize="34" className="fill-muted-foreground">
          ?
        </text>
      )}
      {fig?.t === 'arrow' && (
        <g transform={`rotate(${fig.rot})`} className="fill-foreground">
          <polygon points="0,-34 14,2 4,-2 4,30 -4,30 -4,-2 -14,2" />
        </g>
      )}
      {fig?.t === 'dots' &&
        DOTS.slice(0, 9)
          .filter((_, i) => i < fig.n)
          .map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" className="fill-foreground" />)}
      {fig?.t === 'poly' && <polygon points={polygon(fig.sides)} className="fill-none stroke-foreground" strokeWidth="4" strokeLinejoin="round" />}
    </svg>
  )
}
