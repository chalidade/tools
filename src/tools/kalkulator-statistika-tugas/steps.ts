import { tr } from '@/lib/i18n'

// School statistics with worked steps, the way Indonesian textbooks write
// them: single data (sorted list, mean = Σx/n, median position, mode,
// quartile positions, range, variance and SD) and grouped data from a
// frequency table (class marks, Σf·x, Me = Tb + ((n/2 − F)/f)·p, Mo = Tb +
// (d1/(d1 + d2))·p, quartiles, variance Σf(x − x̄)²/n).

export interface Line { label: string; formula: string; result: string }
const r = (v: number, dp = 2) => (Number.isFinite(v) ? Number(v.toFixed(dp)).toString().replace('.', ',') : '–')
const rr = (v: number) => r(v, 2)

export function single(xs: number[], sample: boolean): { sorted: number[]; lines: Line[] } {
  const s = [...xs].sort((a, b) => a - b), n = s.length
  if (!n) return { sorted: [], lines: [] }
  const sum = s.reduce((a, b) => a + b, 0), mean = sum / n
  const at = (pos: number) => { const lo = Math.floor(pos), f = pos - lo; return lo >= n ? s[n - 1] : lo < 1 ? s[0] : s[lo - 1] + f * ((s[lo] ?? s[lo - 1]) - s[lo - 1]) }
  const cnt = new Map<number, number>(); s.forEach((x) => cnt.set(x, (cnt.get(x) ?? 0) + 1))
  const top = Math.max(...cnt.values())
  const modes = top > 1 ? [...cnt].filter(([, c]) => c === top).map(([x]) => x) : []
  const dev = s.reduce((a, x) => a + (x - mean) ** 2, 0)
  const varr = dev / (sample ? n - 1 : n)
  const q = (k: number) => { const pos = (k * (n + 1)) / 4; return { pos, v: at(pos) } }
  const [q1, q2, q3] = [q(1), q(2), q(3)]
  const den = sample ? 'n − 1' : 'n'
  return { sorted: s, lines: [
    { label: 'n', formula: '', result: String(n) },
    { label: 'Mean (x̄)', formula: `Σx / n = ${rr(sum)} / ${n}`, result: rr(mean) },
    { label: 'Median', formula: n % 2 ? tr(`data ke-(n+1)/2 = data ke-${(n + 1) / 2}`, `value no. (n+1)/2 = no. ${(n + 1) / 2}`) : tr(`(data ke-${n / 2} + data ke-${n / 2 + 1}) / 2`, `(value no. ${n / 2} + no. ${n / 2 + 1}) / 2`) + ` = (${r(s[n / 2 - 1])} + ${r(s[n / 2])}) / 2`, result: rr(q2.v) },
    { label: 'Modus', formula: modes.length ? tr(`muncul ${top} kali`, `appears ${top} times`) : tr('semua muncul sekali', 'each appears once'), result: modes.length ? modes.map((x) => r(x)).join('; ') : '–' },
    { label: 'Q1', formula: tr(`data ke-¼(n+1) = ke-${r(q1.pos)}`, `value no. ¼(n+1) = ${r(q1.pos)}`), result: rr(q1.v) },
    { label: 'Q3', formula: tr(`data ke-¾(n+1) = ke-${r(q3.pos)}`, `value no. ¾(n+1) = ${r(q3.pos)}`), result: rr(q3.v) },
    { label: 'Jangkauan', formula: `x max − x min = ${r(s[n - 1])} − ${r(s[0])}`, result: rr(s[n - 1] - s[0]) },
    { label: 'Jangkauan antarkuartil', formula: `Q3 − Q1 = ${rr(q3.v)} − ${rr(q1.v)}`, result: rr(q3.v - q1.v) },
    { label: 'Simpangan rata-rata', formula: `Σ|x − x̄| / n = ${rr(s.reduce((a, x) => a + Math.abs(x - mean), 0))} / ${n}`, result: rr(s.reduce((a, x) => a + Math.abs(x - mean), 0) / n) },
    { label: 'Ragam (s²)', formula: `Σ(x − x̄)² / (${den}) = ${rr(dev)} / ${sample ? n - 1 : n}`, result: rr(varr) },
    { label: 'Simpangan baku (s)', formula: `√${rr(varr)}`, result: rr(Math.sqrt(varr)) },
  ] }
}

export interface Cls { lo: number; hi: number; f: number }
export function parseClasses(text: string): Cls[] {
  return text.split('\n').map((l) => l.match(/(-?\d+(?:[.,]\d+)?)\s*[-–—]\s*(-?\d+(?:[.,]\d+)?)\D+(\d+)/)).filter(Boolean).map((m) => ({ lo: +m![1].replace(',', '.'), hi: +m![2].replace(',', '.'), f: +m![3] }))
}

export function grouped(cls: Cls[], sample: boolean) {
  if (cls.length < 2) return null
  const step = cls[1].lo - cls[0].lo // class width p
  const unit = Math.round((cls[0].lo + step - cls[0].hi) * 1000) / 1000 || 1 // gap between hi and next lo
  const half = unit / 2
  const rows = cls.map((c) => ({ ...c, x: (c.lo + c.hi) / 2, tb: c.lo - half }))
  const n = rows.reduce((a, c) => a + c.f, 0)
  let cum = 0
  const withF = rows.map((c) => { const F = cum; cum += c.f; return { ...c, F, fk: cum, fx: c.f * c.x } })
  const sfx = withF.reduce((a, c) => a + c.fx, 0), mean = sfx / n
  const loc = (target: number, name: string) => {
    const k = withF.find((c) => c.fk >= target) ?? withF[withF.length - 1]
    const v = k.tb + ((target - k.F) / k.f) * step
    return { line: { label: name, formula: `Tb + ((${r(target)} − F)/f)·p = ${r(k.tb)} + ((${r(target)} − ${k.F})/${k.f})·${r(step)}`, result: rr(v) }, v, k }
  }
  const me = loc(n / 2, 'Median')
  const q1 = loc(n / 4, 'Q1'), q3 = loc((3 * n) / 4, 'Q3')
  const mi = withF.reduce((b, c, i) => (c.f > withF[b].f ? i : b), 0)
  const mk = withF[mi]
  const d1 = mk.f - (withF[mi - 1]?.f ?? 0), d2 = mk.f - (withF[mi + 1]?.f ?? 0)
  const mo = mk.tb + (d1 / (d1 + d2 || 1)) * step
  const dev = withF.reduce((a, c) => a + c.f * (c.x - mean) ** 2, 0)
  const varr = dev / (sample ? n - 1 : n)
  const lines: Line[] = [
    { label: 'n = Σf', formula: '', result: String(n) },
    { label: 'Panjang kelas (p)', formula: `${r(cls[1].lo)} − ${r(cls[0].lo)}`, result: r(step) },
    { label: 'Mean (x̄)', formula: `Σf·x / Σf = ${rr(sfx)} / ${n}`, result: rr(mean) },
    me.line,
    { label: 'Modus', formula: `Tb + (d1/(d1 + d2))·p = ${r(mk.tb)} + (${d1}/(${d1} + ${d2}))·${r(step)}`, result: rr(mo) },
    q1.line, q3.line,
    { label: 'Ragam (s²)', formula: `Σf(x − x̄)² / ${sample ? '(n − 1)' : 'n'} = ${rr(dev)} / ${sample ? n - 1 : n}`, result: rr(varr) },
    { label: 'Simpangan baku (s)', formula: `√${rr(varr)}`, result: rr(Math.sqrt(varr)) },
  ]
  return { rows: withF, lines, mean, n, step, sfx }
}
