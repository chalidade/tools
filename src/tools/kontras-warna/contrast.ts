import { contrast, fromHsl, toHsl, type RGB } from '../color-picker/color'

export const LEVELS = [
  { id: 'AA', size: 'normal', min: 4.5 },
  { id: 'AAA', size: 'normal', min: 7 },
  { id: 'AA', size: 'large', min: 3 },
  { id: 'AAA', size: 'large', min: 4.5 },
] as const

/** WCAG works on 8-bit colours; round first so "#777" is judged as browsers draw it. */
export const rounded = (c: RGB): RGB => ({ r: Math.round(c.r), g: Math.round(c.g), b: Math.round(c.b) })
export const ratioOf = (a: RGB, b: RGB) => contrast(rounded(a), rounded(b))
/** Shown truncated, never rounded up: 4.496 must not read as passing 4.5. */
export const formatRatio = (r: number) => (Math.floor(r * 100) / 100).toFixed(2)

/** The text colour closest in lightness to `fg` (same hue and saturation) that reaches `target` on `bg`. */
export function nearestPassing(fg: RGB, bg: RGB, target: number): RGB | null {
  const { h, s, l } = toHsl(fg)
  for (let step = 0; step <= 100; step += 0.5) {
    for (const candidate of [l - step, l + step]) {
      if (candidate < 0 || candidate > 100) continue
      const c = rounded(fromHsl(h, s, candidate))
      if (ratioOf(c, bg) >= target) return c
    }
  }
  return null
}
