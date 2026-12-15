import { contrast, fromHsl, parseColor, toHex, toHsl, type RGB } from '../color-picker/color'

export interface Stop {
  color: string
  pos: number
}

export type GradientKind = 'linear' | 'radial' | 'conic'

export function gradientCss(kind: GradientKind, angle: number, stops: Stop[]): string {
  const list = [...stops]
    .sort((a, b) => a.pos - b.pos)
    .map((s) => `${s.color} ${Math.round(s.pos)}%`)
    .join(', ')
  if (kind === 'linear') return `linear-gradient(${Math.round(angle)}deg, ${list})`
  if (kind === 'radial') return `radial-gradient(circle at center, ${list})`
  return `conic-gradient(from ${Math.round(angle)}deg at center, ${list})`
}

export interface Shadow {
  x: number
  y: number
  blur: number
  spread: number
  color: string
  opacity: number
  inset: boolean
}

export function withAlpha(color: string, alpha: number): string {
  const rgb = parseColor(color)
  if (!rgb) return color
  return `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${+alpha.toFixed(2)})`
}

export function shadowCss(list: Shadow[]): string {
  if (!list.length) return 'none'
  return list
    .map((s) => `${s.inset ? 'inset ' : ''}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${withAlpha(s.color, s.opacity)}`)
    .join(',\n    ')
}

/** Four horizontal and four vertical radii in % (blob) → border-radius value. */
export function blobRadius(h: number[], v: number[]): string {
  return `${h.map((n) => Math.round(n) + '%').join(' ')} / ${v.map((n) => Math.round(n) + '%').join(' ')}`
}

/** Deterministic pseudo-random blob radii from a seed. */
export function randomBlob(seed: number): { h: number[]; v: number[] } {
  let s = seed >>> 0 || 1
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
  const pick = () => {
    const a = 30 + Math.round(rnd() * 40)
    return [a, 100 - a]
  }
  const [h1, h2] = pick()
  const [h3, h4] = pick()
  const [v1, v2] = pick()
  const [v3, v4] = pick()
  return { h: [h1, h2, h3, h4].slice(0, 4), v: [v1, v3, v2, v4] }
}

export function glassCss(blur: number, opacity: number, color: string, border: number): string {
  return [
    `background: ${withAlpha(color, opacity)};`,
    `backdrop-filter: blur(${blur}px);`,
    `-webkit-backdrop-filter: blur(${blur}px);`,
    `border: 1px solid ${withAlpha('#ffffff', border)};`,
    `border-radius: 16px;`,
  ].join('\n')
}

export type Harmony = 'complementary' | 'analogous' | 'triadic' | 'split' | 'tetradic' | 'mono'

export function harmony(base: RGB, kind: Harmony): RGB[] {
  const { h, s, l } = toHsl(base)
  const turn = (d: number) => fromHsl((h + d + 360) % 360, s, l)
  switch (kind) {
    case 'complementary':
      return [base, turn(180)]
    case 'analogous':
      return [turn(-30), base, turn(30)]
    case 'triadic':
      return [base, turn(120), turn(240)]
    case 'split':
      return [base, turn(150), turn(210)]
    case 'tetradic':
      return [base, turn(90), turn(180), turn(270)]
    default:
      return [20, 35, 50, 65, 80].map((x) => fromHsl(h, s, x))
  }
}

export function shades(base: RGB, n = 9): { shade: RGB; tint: RGB }[] {
  const { h, s, l } = toHsl(base)
  const out: { shade: RGB; tint: RGB }[] = []
  for (let i = 1; i <= n; i++) {
    const f = i / (n + 1)
    out.push({ shade: fromHsl(h, s, l * (1 - f)), tint: fromHsl(h, s, l + (100 - l) * f) })
  }
  return out
}

export const hex = (c: RGB) => toHex(c)

export function ratio(a: RGB, b: RGB) {
  return contrast(
    { r: Math.round(a.r), g: Math.round(a.g), b: Math.round(a.b) },
    { r: Math.round(b.r), g: Math.round(b.g), b: Math.round(b.b) },
  )
}

/** Tailwind arbitrary-value version: spaces become underscores. */
export const tw = (prop: string, value: string) => `[${prop}:${value.replace(/\s+/g, '_')}]`
