import { useEffect, useRef, useState } from 'react'
import { isConvex, type Pt, type Quad } from './geometry'

/** The photo with four draggable corner handles drawn over it. */
export function CornerEditor({ page, onChange }: { page: { canvas: HTMLCanvasElement; quad: Quad }; onChange: (q: Quad) => void }) {
  const { width: w, height: h } = page.canvas
  const svgRef = useRef<SVGSVGElement>(null)
  const holder = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<number | null>(null)

  useEffect(() => {
    const el = holder.current
    if (!el) return
    el.replaceChildren(page.canvas)
    page.canvas.className = 'block h-auto w-full'
  }, [page.canvas])

  function toImage(e: React.PointerEvent): Pt {
    const svg = svgRef.current!
    const m = svg.getScreenCTM()!.inverse()
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m)
    return { x: Math.min(Math.max(p.x, 0), w), y: Math.min(Math.max(p.y, 0), h) }
  }

  function move(e: React.PointerEvent) {
    if (drag === null) return
    const next = [...page.quad] as Quad
    next[drag] = toImage(e)
    onChange(next)
  }

  const r = Math.max(w, h) / 40
  const points = page.quad.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div className="relative overflow-hidden rounded-xl border bg-muted/40 touch-none select-none">
      <div ref={holder} />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`}
        className="absolute inset-0 size-full"
        onPointerMove={move}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
      >
        <polygon
          points={points}
          fill="rgb(99 102 241 / 0.15)"
          stroke={isConvex(page.quad) ? 'rgb(99 102 241)' : 'rgb(239 68 68)'}
          strokeWidth={r / 5}
        />
        {page.quad.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={r}
            fill="rgb(99 102 241 / 0.55)"
            stroke="white"
            strokeWidth={r / 6}
            className="cursor-grab"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              setDrag(i)
            }}
          />
        ))}
      </svg>
    </div>
  )
}
