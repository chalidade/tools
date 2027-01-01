// Statistical process control helpers: control-chart constants, X̄-R,
// I-MR and p charts, run rules, capability indices, and a small SVG line
// chart with centre and limit lines.

/** n → [A2, D3, D4, d2] for subgroups of 2–10. */
export const CONST: Record<number, [number, number, number, number]> = {
  2: [1.88, 0, 3.267, 1.128], 3: [1.023, 0, 2.574, 1.693], 4: [0.729, 0, 2.282, 2.059], 5: [0.577, 0, 2.114, 2.326],
  6: [0.483, 0, 2.004, 2.534], 7: [0.419, 0.076, 1.924, 2.704], 8: [0.373, 0.136, 1.864, 2.847], 9: [0.337, 0.184, 1.816, 2.97], 10: [0.308, 0.223, 1.777, 3.078],
}

export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / (v.length || 1)
export const sd = (v: number[]) => { const m = mean(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1)) }

/** Standard normal CDF (Abramowitz–Stegun 7.1.26, error < 1.5e-7). */
export function phi(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2)
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2
}

export interface Limits { cl: number; ucl: number | number[]; lcl: number | number[] }
export interface ChartData { title: string; values: number[]; lim: Limits }

/** Indices of points outside the limits, and of runs of 7+ on one side of the centre. */
export function signals(values: number[], lim: Limits) {
  const at = (x: number | number[], i: number) => (Array.isArray(x) ? x[i] : x)
  const out = values.map((v, i) => v > at(lim.ucl, i) || v < at(lim.lcl, i))
  const run = values.map(() => false)
  let side = 0, len = 0
  values.forEach((v, i) => {
    const s = v > lim.cl ? 1 : v < lim.cl ? -1 : 0
    len = s !== 0 && s === side ? len + 1 : s !== 0 ? 1 : 0
    side = s
    if (len >= 7) for (let k = i - len + 1; k <= i; k++) run[k] = true
  })
  return { out, run }
}

export function xbarR(groups: number[][]) {
  const n = groups[0]?.length ?? 0
  const c = CONST[n]
  if (!c) return null
  const xb = groups.map(mean), r = groups.map((g) => Math.max(...g) - Math.min(...g))
  const X = mean(xb), R = mean(r)
  return { n, xb, r, X, R, sigma: R / c[3], x: { cl: X, ucl: X + c[0] * R, lcl: X - c[0] * R }, rl: { cl: R, ucl: c[2] * R, lcl: c[1] * R } }
}
export function iMR(v: number[]) {
  const mr = v.slice(1).map((x, i) => Math.abs(x - v[i]))
  const X = mean(v), M = mean(mr)
  return { mr, X, M, sigma: M / 1.128, x: { cl: X, ucl: X + 2.66 * M, lcl: X - 2.66 * M }, rl: { cl: M, ucl: 3.267 * M, lcl: 0 } }
}
/** p chart with varying sample sizes: limits per point. */
export function pChart(def: number[], size: number[]) {
  const p = def.map((d, i) => d / (size[i] || 1))
  const P = def.reduce((a, b) => a + b, 0) / (size.reduce((a, b) => a + b, 0) || 1)
  const s = size.map((n) => 3 * Math.sqrt((P * (1 - P)) / (n || 1)))
  return { p, P, lim: { cl: P, ucl: s.map((x) => Math.min(1, P + x)), lcl: s.map((x) => Math.max(0, P - x)) } }
}

const fmtN = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(1) : Math.abs(v) >= 1 ? v.toFixed(3) : v.toFixed(4))

/** A control chart as SVG: points joined, red where a signal fires, dashed limits. */
export function chartSvg(d: ChartData, W = 760, H = 260) {
  const L = 56, R = 70, T = 28, B = 28
  const at = (x: number | number[], i: number) => (Array.isArray(x) ? x[i] : x)
  const lims = d.values.flatMap((_, i) => [at(d.lim.ucl, i), at(d.lim.lcl, i)])
  let lo = Math.min(...d.values, ...lims), hi = Math.max(...d.values, ...lims)
  if (!(hi > lo)) { hi = lo + 1; lo -= 1 }
  const pad = (hi - lo) * 0.08; lo -= pad; hi += pad
  const X = (i: number) => L + (d.values.length > 1 ? (i / (d.values.length - 1)) * (W - L - R) : (W - L - R) / 2)
  const Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B)
  const { out, run } = signals(d.values, d.lim)
  const o: string[] = [`<rect width="100%" height="100%" fill="#fff"/>`, `<text x="${L}" y="18" font-size="13" font-weight="700" fill="#111">${d.title}</text>`]
  const line = (x: number | number[], color: string, dash: string, label: string) => {
    const pts = d.values.map((_, i) => `${X(i)},${Y(at(x, i))}`).join(' ')
    o.push(`<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="${dash}"/>`)
    const last = at(x, d.values.length - 1)
    o.push(`<text x="${W - R + 6}" y="${Y(last) + 4}" font-size="11" fill="${color}">${label} ${fmtN(last)}</text>`)
  }
  line(d.lim.ucl, '#d32f2f', '6 4', 'UCL')
  line(d.lim.lcl, '#d32f2f', '6 4', 'LCL')
  line(d.lim.cl, '#0a8a3a', '', 'CL')
  o.push(`<polyline points="${d.values.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>`)
  d.values.forEach((v, i) => o.push(`<circle cx="${X(i)}" cy="${Y(v)}" r="${out[i] || run[i] ? 4.5 : 3}" fill="${out[i] ? '#d32f2f' : run[i] ? '#f59e0b' : '#1d4ed8'}"/>`))
  const step = Math.max(1, Math.ceil(d.values.length / 20))
  d.values.forEach((_, i) => { if (i % step === 0) o.push(`<text x="${X(i)}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#666">${i + 1}</text>`) })
  o.push(`<line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="#ccc"/>`)
  ;[lo + pad, (lo + hi) / 2, hi - pad].forEach((v) => o.push(`<text x="${L - 6}" y="${Y(v) + 4}" font-size="10" text-anchor="end" fill="#666">${fmtN(v)}</text>`))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">${o.join('')}</svg>`
}
