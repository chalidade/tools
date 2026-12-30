// School physics formulas. Each one is written as `left = right`; any of
// its variables can be the unknown, found numerically (the formulas are
// smooth, so a sign-change scan plus bisection is enough), which keeps the
// list easy to extend without rearranging every formula by hand.

export interface V { k: string; name: [string, string]; unit: string; def?: string }
export interface Fm { id: string; topic: string; name: [string, string]; text: string; vars: V[]; f: (v: Record<string, number>) => number }

const deg = (x: number) => (x * Math.PI) / 180
const v = (k: string, id: string, en: string, unit: string, def?: string): V => ({ k, name: [id, en], unit, def })

export const TOPICS: [string, string, string][] = [['glb', 'Gerak lurus', 'Linear motion'], ['gaya', 'Gaya & Newton', 'Force & Newton'], ['energi', 'Usaha, energi & daya', 'Work, energy & power'], ['momentum', 'Momentum & impuls', 'Momentum & impulse'], ['fluida', 'Tekanan & fluida', 'Pressure & fluids'], ['gelombang', 'Gelombang', 'Waves'], ['listrik', 'Listrik', 'Electricity']]

export const FORMULAS: Fm[] = [
  { id: 'glb', topic: 'glb', name: ['GLB: jarak', 'Uniform motion'], text: 's = v · t', vars: [v('s', 'jarak', 'distance', 'm'), v('v', 'kecepatan', 'speed', 'm/s'), v('t', 'waktu', 'time', 's')], f: (x) => x.s - x.v * x.t },
  { id: 'glbb-v', topic: 'glb', name: ['GLBB: kecepatan akhir', 'Uniform acceleration: final speed'], text: 'v = v0 + a · t', vars: [v('v', 'kecepatan akhir', 'final speed', 'm/s'), v('v0', 'kecepatan awal', 'initial speed', 'm/s'), v('a', 'percepatan', 'acceleration', 'm/s²'), v('t', 'waktu', 'time', 's')], f: (x) => x.v - (x.v0 + x.a * x.t) },
  { id: 'glbb-s', topic: 'glb', name: ['GLBB: jarak', 'Uniform acceleration: distance'], text: 's = v0 · t + ½ · a · t²', vars: [v('s', 'jarak', 'distance', 'm'), v('v0', 'kecepatan awal', 'initial speed', 'm/s'), v('a', 'percepatan', 'acceleration', 'm/s²'), v('t', 'waktu', 'time', 's')], f: (x) => x.s - (x.v0 * x.t + 0.5 * x.a * x.t ** 2) },
  { id: 'glbb-v2', topic: 'glb', name: ['GLBB: tanpa waktu', 'Uniform acceleration: no time'], text: 'v² = v0² + 2 · a · s', vars: [v('v', 'kecepatan akhir', 'final speed', 'm/s'), v('v0', 'kecepatan awal', 'initial speed', 'm/s'), v('a', 'percepatan', 'acceleration', 'm/s²'), v('s', 'jarak', 'distance', 'm')], f: (x) => x.v ** 2 - (x.v0 ** 2 + 2 * x.a * x.s) },
  { id: 'jatuh', topic: 'glb', name: ['Gerak jatuh bebas', 'Free fall'], text: 'h = ½ · g · t²', vars: [v('h', 'ketinggian', 'height', 'm'), v('g', 'percepatan gravitasi', 'gravity', 'm/s²', '10'), v('t', 'waktu', 'time', 's')], f: (x) => x.h - 0.5 * x.g * x.t ** 2 },
  { id: 'newton2', topic: 'gaya', name: ['Hukum II Newton', 'Newton’s second law'], text: 'F = m · a', vars: [v('F', 'gaya total', 'net force', 'N'), v('m', 'massa', 'mass', 'kg'), v('a', 'percepatan', 'acceleration', 'm/s²')], f: (x) => x.F - x.m * x.a },
  { id: 'berat', topic: 'gaya', name: ['Gaya berat', 'Weight'], text: 'w = m · g', vars: [v('w', 'berat', 'weight', 'N'), v('m', 'massa', 'mass', 'kg'), v('g', 'percepatan gravitasi', 'gravity', 'm/s²', '10')], f: (x) => x.w - x.m * x.g },
  { id: 'gesek', topic: 'gaya', name: ['Gaya gesek', 'Friction'], text: 'fg = μ · N', vars: [v('fg', 'gaya gesek', 'friction', 'N'), v('μ', 'koefisien gesek', 'friction coefficient', ''), v('N', 'gaya normal', 'normal force', 'N')], f: (x) => x.fg - x['μ'] * x.N },
  { id: 'pegas', topic: 'gaya', name: ['Hukum Hooke', 'Hooke’s law'], text: 'F = k · Δx', vars: [v('F', 'gaya', 'force', 'N'), v('k', 'konstanta pegas', 'spring constant', 'N/m'), v('Δx', 'pertambahan panjang', 'extension', 'm')], f: (x) => x.F - x.k * x['Δx'] },
  { id: 'ek', topic: 'energi', name: ['Energi kinetik', 'Kinetic energy'], text: 'Ek = ½ · m · v²', vars: [v('Ek', 'energi kinetik', 'kinetic energy', 'J'), v('m', 'massa', 'mass', 'kg'), v('v', 'kecepatan', 'speed', 'm/s')], f: (x) => x.Ek - 0.5 * x.m * x.v ** 2 },
  { id: 'ep', topic: 'energi', name: ['Energi potensial', 'Potential energy'], text: 'Ep = m · g · h', vars: [v('Ep', 'energi potensial', 'potential energy', 'J'), v('m', 'massa', 'mass', 'kg'), v('g', 'percepatan gravitasi', 'gravity', 'm/s²', '10'), v('h', 'ketinggian', 'height', 'm')], f: (x) => x.Ep - x.m * x.g * x.h },
  { id: 'usaha', topic: 'energi', name: ['Usaha', 'Work'], text: 'W = F · s · cos θ', vars: [v('W', 'usaha', 'work', 'J'), v('F', 'gaya', 'force', 'N'), v('s', 'perpindahan', 'displacement', 'm'), v('θ', 'sudut', 'angle', '°', '0')], f: (x) => x.W - x.F * x.s * Math.cos(deg(x['θ'])) },
  { id: 'daya', topic: 'energi', name: ['Daya', 'Power'], text: 'P = W / t', vars: [v('P', 'daya', 'power', 'W'), v('W', 'usaha/energi', 'work/energy', 'J'), v('t', 'waktu', 'time', 's')], f: (x) => x.P * x.t - x.W },
  { id: 'momentum', topic: 'momentum', name: ['Momentum', 'Momentum'], text: 'p = m · v', vars: [v('p', 'momentum', 'momentum', 'kg·m/s'), v('m', 'massa', 'mass', 'kg'), v('v', 'kecepatan', 'velocity', 'm/s')], f: (x) => x.p - x.m * x.v },
  { id: 'impuls', topic: 'momentum', name: ['Impuls', 'Impulse'], text: 'I = F · Δt', vars: [v('I', 'impuls', 'impulse', 'N·s'), v('F', 'gaya', 'force', 'N'), v('Δt', 'selang waktu', 'time interval', 's')], f: (x) => x.I - x.F * x['Δt'] },
  { id: 'tekanan', topic: 'fluida', name: ['Tekanan', 'Pressure'], text: 'P = F / A', vars: [v('P', 'tekanan', 'pressure', 'Pa'), v('F', 'gaya', 'force', 'N'), v('A', 'luas bidang', 'area', 'm²')], f: (x) => x.P * x.A - x.F },
  { id: 'hidrostatis', topic: 'fluida', name: ['Tekanan hidrostatis', 'Hydrostatic pressure'], text: 'Ph = ρ · g · h', vars: [v('Ph', 'tekanan hidrostatis', 'hydrostatic pressure', 'Pa'), v('ρ', 'massa jenis', 'density', 'kg/m³', '1000'), v('g', 'percepatan gravitasi', 'gravity', 'm/s²', '10'), v('h', 'kedalaman', 'depth', 'm')], f: (x) => x.Ph - x['ρ'] * x.g * x.h },
  { id: 'massajenis', topic: 'fluida', name: ['Massa jenis', 'Density'], text: 'ρ = m / V', vars: [v('ρ', 'massa jenis', 'density', 'kg/m³'), v('m', 'massa', 'mass', 'kg'), v('V', 'volume', 'volume', 'm³')], f: (x) => x['ρ'] * x.V - x.m },
  { id: 'archimedes', topic: 'fluida', name: ['Gaya apung (Archimedes)', 'Buoyancy (Archimedes)'], text: 'Fa = ρ · g · V', vars: [v('Fa', 'gaya apung', 'buoyant force', 'N'), v('ρ', 'massa jenis fluida', 'fluid density', 'kg/m³', '1000'), v('g', 'percepatan gravitasi', 'gravity', 'm/s²', '10'), v('V', 'volume tercelup', 'submerged volume', 'm³')], f: (x) => x.Fa - x['ρ'] * x.g * x.V },
  { id: 'gelombang', topic: 'gelombang', name: ['Cepat rambat gelombang', 'Wave speed'], text: 'v = λ · f', vars: [v('v', 'cepat rambat', 'wave speed', 'm/s'), v('λ', 'panjang gelombang', 'wavelength', 'm'), v('f', 'frekuensi', 'frequency', 'Hz')], f: (x) => x.v - x['λ'] * x.f },
  { id: 'periode', topic: 'gelombang', name: ['Periode & frekuensi', 'Period & frequency'], text: 'f = n / t', vars: [v('f', 'frekuensi', 'frequency', 'Hz'), v('n', 'jumlah getaran', 'oscillations', ''), v('t', 'waktu', 'time', 's')], f: (x) => x.f * x.t - x.n },
  { id: 'ohm', topic: 'listrik', name: ['Hukum Ohm', 'Ohm’s law'], text: 'V = I · R', vars: [v('V', 'tegangan', 'voltage', 'V'), v('I', 'kuat arus', 'current', 'A'), v('R', 'hambatan', 'resistance', 'Ω')], f: (x) => x.V - x.I * x.R },
  { id: 'dayalistrik', topic: 'listrik', name: ['Daya listrik', 'Electric power'], text: 'P = V · I', vars: [v('P', 'daya', 'power', 'W'), v('V', 'tegangan', 'voltage', 'V'), v('I', 'kuat arus', 'current', 'A')], f: (x) => x.P - x.V * x.I },
  { id: 'energilistrik', topic: 'listrik', name: ['Energi listrik', 'Electric energy'], text: 'W = P · t', vars: [v('W', 'energi', 'energy', 'J'), v('P', 'daya', 'power', 'W'), v('t', 'waktu', 'time', 's')], f: (x) => x.W - x.P * x.t },
  { id: 'muatan', topic: 'listrik', name: ['Muatan listrik', 'Charge'], text: 'Q = I · t', vars: [v('Q', 'muatan', 'charge', 'C'), v('I', 'kuat arus', 'current', 'A'), v('t', 'waktu', 'time', 's')], f: (x) => x.Q - x.I * x.t },
]

/** Solve f = 0 for one variable; prefers a non-negative root. */
export function solveFor(fm: Fm, unknown: string, known: Record<string, number>): number[] {
  const g = (u: number) => fm.f({ ...known, [unknown]: u })
  const pts: number[] = [0]
  for (let e = -6; e <= 9; e += 0.05) pts.push(10 ** e, -(10 ** e))
  pts.sort((a, b) => a - b)
  const roots: number[] = []
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1], b = pts[i], fa = g(a), fb = g(b)
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) continue
    if (fa === 0) { roots.push(a); continue }
    if (fa * fb > 0) continue
    for (let k = 0; k < 200; k++) { const m = (a + b) / 2, fm2 = g(m); if (fa * fm2 <= 0) { b = m; fb = fm2 } else { a = m; fa = fm2 } }
    roots.push((a + b) / 2)
  }
  const out = roots.filter((r, i) => i === 0 || Math.abs(r - roots[i - 1]) > 1e-9 * Math.max(1, Math.abs(r)))
  return out.sort((a, b) => (a < 0 ? 1 : 0) - (b < 0 ? 1 : 0) || Math.abs(a) - Math.abs(b))
}

/** The formula text with numbers in place of the known symbols. */
export function substitute(text: string, vals: Record<string, string>) {
  const keys = Object.keys(vals).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!keys.length) return text
  const re = new RegExp(`(?<![\\p{L}\\d])(${keys.join('|')})(?![\\p{L}\\d])`, 'gu')
  return text.replace(re, (k) => `(${vals[k]})`)
}
