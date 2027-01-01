// Compiles "2x^2 - 3sin(x) + 1" into a function of x: a tokenizer and a
// precedence-climbing parser building closures, never eval(). Implicit
// multiplication (2x, 3(x+1), x sin x), ^ right-assoc, unary minus binds
// looser than ^ (−x² = −(x²)), × ÷ − accepted, comma decimals between digits.

/** The formula could not be read; `message` is the part at fault. */
export class FnError extends Error {}

export type F = (x: number) => number

const FUNCS: Record<string, (v: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  sqrt: Math.sqrt, akar: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp,
  floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign,
  sec: (v) => 1 / Math.cos(v), csc: (v) => 1 / Math.sin(v), cot: (v) => 1 / Math.tan(v),
}
const CONSTS: Record<string, number> = { pi: Math.PI, π: Math.PI, e: Math.E }
const NAMES = [...Object.keys(FUNCS), ...Object.keys(CONSTS), 'x'].sort((a, b) => b.length - a.length)

type Tok = { k: 'num'; v: number } | { k: 'id'; v: string } | { k: 'op'; v: string }

function tokenize(src: string): Tok[] {
  const s = src
    .replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=/i, '')
    .replace(/[×·]/g, '*')
    .replace(/[÷:]/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√/g, 'sqrt')
    .toLowerCase()
  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (c === ' ') {
      i++
      continue
    }
    if (/[0-9.]/.test(c) || (c === ',' && /\d/.test(s[i - 1] ?? '') && /\d/.test(s[i + 1] ?? ''))) {
      let j = i
      while (j < s.length && (/[0-9.]/.test(s[j]) || (s[j] === ',' && /\d/.test(s[j - 1]) && /\d/.test(s[j + 1] ?? '')))) j++
      const v = Number(s.slice(i, j).replace(',', '.'))
      if (!Number.isFinite(v)) throw new FnError(s.slice(i, j))
      out.push({ k: 'num', v })
      i = j
      continue
    }
    if ('+-*/^()'.includes(c)) {
      out.push({ k: 'op', v: c })
      i++
      continue
    }
    const name = NAMES.find((n) => s.startsWith(n, i))
    if (name) {
      out.push({ k: 'id', v: name })
      i += name.length
      continue
    }
    throw new FnError(c)
  }
  return out
}

/** "2x^2 - 3 sin(x)" → a function of x. Throws FnError. */
export function compile(src: string): F {
  const toks = tokenize(src)
  if (!toks.length) throw new FnError('empty')
  let p = 0
  const peek = () => toks[p]
  const isOp = (v: string) => toks[p]?.k === 'op' && toks[p].v === v

  // expr := term (('+'|'-') term)*
  const expr = (): F => {
    let a = term()
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v
      const l = a
      const r = term()
      a = op === '+' ? (x) => l(x) + r(x) : (x) => l(x) - r(x)
    }
    return a
  }
  // term := unary (('*'|'/'|implicit) unary)*
  const startsFactor = () => {
    const t = peek()
    return !!t && (t.k === 'num' || t.k === 'id' || (t.k === 'op' && t.v === '('))
  }
  const term = (): F => {
    let a = unary()
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = toks[p++].v
        const l = a
        const r = unary()
        a = op === '*' ? (x) => l(x) * r(x) : (x) => l(x) / r(x)
      } else if (startsFactor()) {
        const l = a
        const r = power()
        a = (x) => l(x) * r(x)
      } else return a
    }
  }
  const unary = (): F => {
    if (isOp('-')) {
      p++
      const f = unary()
      return (x) => -f(x)
    }
    if (isOp('+')) {
      p++
      return unary()
    }
    return power()
  }
  // power := atom ('^' unary)?
  const power = (): F => {
    const base = atom()
    if (isOp('^')) {
      p++
      const ex = unary()
      return (x) => base(x) ** ex(x)
    }
    return base
  }
  const atom = (): F => {
    const t = toks[p++]
    if (!t) throw new FnError('end')
    if (t.k === 'num') {
      const v = t.v
      return () => v
    }
    if (t.k === 'op' && t.v === '(') {
      const e = expr()
      if (!isOp(')')) throw new FnError(')')
      p++
      return e
    }
    if (t.k === 'id') {
      if (t.v === 'x') return (x) => x
      if (t.v in CONSTS) {
        const v = CONSTS[t.v]
        return () => v
      }
      const fn = FUNCS[t.v]
      // sin x, sin(x), sin^2 x
      let pow: F | null = null
      if (isOp('^')) {
        p++
        pow = atom()
      }
      const paren = isOp('(')
      let arg = paren ? atom() : power()
      // sin 2x is sin(2x): without brackets the argument takes the factors up
      // to the next function (sin x cos x stays a product). √2x is √2 · x.
      while (!paren && !['sqrt', 'akar', 'cbrt'].includes(t.v) && toks[p]?.k === 'id' && !(String(toks[p].v) in FUNCS)) {
        const l = arg
        const r = power()
        arg = (x) => l(x) * r(x)
      }
      return pow ? (x) => fn(arg(x)) ** pow!(x) : (x) => fn(arg(x))
    }
    throw new FnError(t.v)
  }
  const f = expr()
  if (p < toks.length) throw new FnError(String(toks[p].v))
  return f
}

// ------------------------------------------------------------ analysis

const bisect = (f: F, a: number, b: number) => {
  let fa = f(a)
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2
    const fm = f(m)
    if (fm === 0) return m
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m
      fa = fm
    } else b = m
  }
  return (a + b) / 2
}

/** Zeros of f on [a, b]: sign changes on a fine grid, refined by bisection; jumps (tan at π/2) and stretches where f is 0 throughout are skipped. */
export function zeros(f: F, a: number, b: number, steps = 2000): number[] {
  const out: number[] = []
  const h = (b - a) / steps
  let x0 = a
  let y0 = f(x0)
  let flat = false
  for (let i = 1; i <= steps; i++) {
    const x1 = a + i * h
    const y1 = f(x1)
    if (Number.isFinite(y0) && Number.isFinite(y1)) {
      if (y0 === 0) {
        if (y1 !== 0 && !flat) out.push(x0)
      } else if (y0 * y1 < 0) {
        const r = bisect(f, x0, x1)
        if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(y0), Math.abs(y1))) out.push(r)
      }
    }
    flat = y0 === 0 && y1 === 0
    x0 = x1
    y0 = y1
  }
  return dedupe(out, h)
}

/** Local minima/maxima: sign changes of the slope. */
export function extrema(f: F, a: number, b: number, steps = 2000): { x: number; y: number; max: boolean }[] {
  const h = (b - a) / steps
  const d = (x: number) => (f(x + h / 10) - f(x - h / 10)) / (h / 5)
  return zeros(d, a, b, steps)
    .map((x) => ({ x, y: f(x), max: f(x - h) < f(x) }))
    .filter((p) => Number.isFinite(p.y) && Math.abs(d(p.x)) < 1e-3 * Math.max(1, Math.abs(p.y)))
}

function dedupe(xs: number[], h: number) {
  const out: number[] = []
  for (const x of xs) if (!out.length || Math.abs(x - out[out.length - 1]) > h / 2) out.push(x)
  return out.map((x) => (Math.abs(x) < 1e-10 ? 0 : x))
}

/** A "nice" grid step (1, 2, 5 × 10ⁿ) for a span covering about `target` lines. */
export function niceStep(span: number, target = 10): number {
  const raw = span / target
  const p = 10 ** Math.floor(Math.log10(raw))
  const m = raw / p
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p
}
