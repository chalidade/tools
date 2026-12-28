import { forwardRef } from 'react'
import { fmt } from '@/components/tool/Form'
import type { Bar } from './pareto'

/** Bars (count, left axis) + cumulative % line (right axis) + cut-off line, as a self-contained SVG. */
export const ParetoChart = forwardRef<SVGSVGElement, { bars: Bar[]; title?: string; cutoff?: number }>(function ParetoChart({ bars, title, cutoff = 80 }, ref) {
  const W = 900
  const H = 480
  const m = { l: 56, r: 56, t: title ? 48 : 20, b: 110 }
  const iw = W - m.l - m.r
  const ih = H - m.t - m.b
  const total = bars.reduce((a, b) => a + b.value, 0)
  const max = total || 1
  const bw = bars.length ? iw / bars.length : 0
  const y = (v: number) => m.t + ih - (v / max) * ih
  const yp = (p: number) => m.t + ih - (p / 100) * ih
  const pts = bars.map((b, i) => `${m.l + bw * (i + 0.5)},${yp(b.cum)}`).join(' ')
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} className="w-full" fontFamily="Helvetica, Arial, sans-serif" role="img" aria-label={title ?? 'Pareto'}>
      <rect width={W} height={H} fill="#fff" />
      {title && (
        <text x={W / 2} y={30} textAnchor="middle" fontSize="20" fontWeight="700" fill="#111">
          {title}
        </text>
      )}
      {[0, 25, 50, 75, 100].map((p) => (
        <g key={p}>
          <line x1={m.l} x2={W - m.r} y1={yp(p)} y2={yp(p)} stroke="#eee" />
          <text x={W - m.r + 6} y={yp(p) + 4} fontSize="12" fill="#555">
            {p}%
          </text>
          <text x={m.l - 6} y={yp(p) + 4} fontSize="12" fill="#555" textAnchor="end">
            {fmt((max * p) / 100, max < 40 ? 2 : 0)}
          </text>
        </g>
      ))}
      <line x1={m.l} x2={W - m.r} y1={yp(cutoff)} y2={yp(cutoff)} stroke="#dc2626" strokeDasharray="6 4" />
      {bars.map((b, i) => (
        <g key={i}>
          <rect x={m.l + bw * i + bw * 0.1} y={y(b.value)} width={bw * 0.8} height={m.t + ih - y(b.value)} fill={b.vital ? '#2563eb' : '#93c5fd'} />
          <text x={m.l + bw * (i + 0.5)} y={y(b.value) - (i === 0 ? 10 : 5)} fontSize="12" textAnchor="middle" fill="#111">
            {fmt(b.value)}
          </text>
          <text transform={`translate(${m.l + bw * (i + 0.5)} ${m.t + ih + 12}) rotate(35)`} fontSize="12" fill="#111">
            {b.label.length > 18 ? b.label.slice(0, 17) + '…' : b.label}
          </text>
        </g>
      ))}
      <polyline points={pts} fill="none" stroke="#f97316" strokeWidth="2.5" />
      {bars.map((b, i) => (
        <circle key={i} cx={m.l + bw * (i + 0.5)} cy={yp(b.cum)} r="4" fill="#f97316" />
      ))}
      <line x1={m.l} x2={m.l} y1={m.t} y2={m.t + ih} stroke="#111" />
      <line x1={W - m.r} x2={W - m.r} y1={m.t} y2={m.t + ih} stroke="#111" />
      <line x1={m.l} x2={W - m.r} y1={m.t + ih} y2={m.t + ih} stroke="#111" />
    </svg>
  )
})

export async function svgToPngBlob(svg: SVGSVGElement, width = 1800) {
  const xml = new XMLSerializer().serializeToString(svg)
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const vb = svg.viewBox.baseVal
    const c = document.createElement('canvas')
    c.width = width
    c.height = Math.round((width * vb.height) / vb.width)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}
