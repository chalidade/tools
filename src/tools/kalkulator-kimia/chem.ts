import { bySymbol } from '@/lib/elements'

// Formula → atom counts → molar mass. Handles nesting "Ca(OH)2", "[Fe(CN)6]",
// and hydrates "CuSO4·5H2O" / "CuSO4.5H2O" / "CuSO4*5H2O".

/** The formula could not be read; `message` is the part at fault. */
export class FormulaError extends Error {}

/** Atom counts: "Ca(OH)2" → Ca 1, O 2, H 2. */
export function atoms(formula: string): Map<string, number> {
  const total = new Map<string, number>()
  const parts = formula.replace(/\s+/g, '').split(/[·.*•]/)
  for (const part of parts) {
    if (!part) continue
    const m = part.match(/^(\d+)(.*)$/)
    const mult = m ? Number(m[1]) : 1
    const body = m ? m[2] : part
    for (const [el, n] of parse(body)) total.set(el, (total.get(el) ?? 0) + n * mult)
  }
  if (!total.size) throw new FormulaError('empty')
  return total
}

function parse(s: string): Map<string, number> {
  let i = 0
  const group = (): Map<string, number> => {
    const out = new Map<string, number>()
    const add = (el: string, n: number) => out.set(el, (out.get(el) ?? 0) + n)
    while (i < s.length) {
      const ch = s[i]
      if (ch === '(' || ch === '[') {
        i++
        const inner = group()
        const close = s[i]
        if (close !== ')' && close !== ']') throw new FormulaError('bracket')
        i++
        const n = count()
        for (const [el, c] of inner) add(el, c * n)
      } else if (ch === ')' || ch === ']') {
        return out
      } else if (/[A-Z]/.test(ch)) {
        let sym = ch
        i++
        while (i < s.length && /[a-z]/.test(s[i])) sym += s[i++]
        if (!bySymbol.has(sym)) throw new FormulaError(sym)
        add(sym, count())
      } else {
        throw new FormulaError(ch)
      }
    }
    return out
  }
  const count = () => {
    let d = ''
    while (i < s.length && /\d/.test(s[i])) d += s[i++]
    return d ? Number(d) : 1
  }
  const r = group()
  if (i < s.length) throw new FormulaError('bracket')
  return r
}

/** Molar mass in g/mol, with each element's share. */
export function molarMass(formula: string) {
  const a = atoms(formula)
  let m = 0
  const parts: { el: string; n: number; mass: number }[] = []
  for (const [el, n] of a) {
    const mass = bySymbol.get(el)!.mass * n
    m += mass
    parts.push({ el, n, mass })
  }
  return { mass: m, parts }
}

export const AVOGADRO = 6.02214076e23

/**
 * pH at 25 °C of a solution of `c` mol/L. Strong: full dissociation of `n`
 * H⁺/OH⁻, plus what water itself gives (so 10⁻⁸ M acid stays below 7); weak:
 * K = x²/(C − x) with `k` as Ka or Kb.
 */
export function ph(kind: 'strong-acid' | 'strong-base' | 'weak-acid' | 'weak-base', c: number, n = 1, k = 1.8e-5): number {
  if (!(c > 0)) return NaN
  const withWater = (x: number) => (x + Math.sqrt(x * x + 4e-14)) / 2
  let h: number
  if (kind === 'strong-acid') h = withWater(c * n)
  else if (kind === 'strong-base') h = 1e-14 / withWater(c * n)
  else if (kind === 'weak-acid') h = (-k + Math.sqrt(k * k + 4 * k * c)) / 2
  else {
    const oh = (-k + Math.sqrt(k * k + 4 * k * c)) / 2
    h = 1e-14 / oh
  }
  return -Math.log10(h)
}
