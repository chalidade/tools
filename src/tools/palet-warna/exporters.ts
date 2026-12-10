// Palette exports: CSS variables, Tailwind config, JSON, and Adobe Swatch
// Exchange (.ase, read by Photoshop, Illustrator, Affinity, Procreate).

import { toHex, toOklch, type RGB } from '../color-picker/color'

export const names = (n: number) => Array.from({ length: n }, (_, i) => `color-${i + 1}`)

export function toCss(colors: RGB[]) {
  return `:root {\n${colors.map((c, i) => `  --${names(colors.length)[i]}: ${toHex(c)};`).join('\n')}\n}\n`
}

export function toTailwind(colors: RGB[]) {
  const body = colors.map((c, i) => `        '${i + 1}': '${toHex(c)}',`).join('\n')
  return `// tailwind.config.js\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        palette: {\n${body}\n        },\n      },\n    },\n  },\n}\n`
}

export function toJson(colors: RGB[]) {
  return JSON.stringify(
    colors.map((c) => {
      const o = toOklch(c)
      return {
        hex: toHex(c),
        rgb: [Math.round(c.r), Math.round(c.g), Math.round(c.b)],
        oklch: [+o.l.toFixed(3), +o.c.toFixed(3), +o.h.toFixed(1)],
      }
    }),
    null,
    2,
  )
}

/** ASE 1.0: one RGB colour entry per swatch, names are the hex codes. */
export function toAse(colors: RGB[]): Blob {
  const blocks = colors.map((c) => {
    const name = toHex(c).toUpperCase() + '\0'
    const len = 2 + name.length * 2 + 4 + 12 + 2
    const buf = new DataView(new ArrayBuffer(6 + len))
    let o = 0
    buf.setUint16(o, 0x0001)
    o += 2
    buf.setUint32(o, len)
    o += 4
    buf.setUint16(o, name.length)
    o += 2
    for (let i = 0; i < name.length; i++, o += 2) buf.setUint16(o, name.charCodeAt(i))
    for (const ch of 'RGB ') buf.setUint8(o++, ch.charCodeAt(0))
    for (const v of [c.r, c.g, c.b]) {
      buf.setFloat32(o, Math.round(v) / 255)
      o += 4
    }
    buf.setUint16(o, 2) // normal (not global/spot)
    return buf.buffer
  })
  const head = new DataView(new ArrayBuffer(12))
  ;[0x41, 0x53, 0x45, 0x46].forEach((b, i) => head.setUint8(i, b))
  head.setUint16(4, 1)
  head.setUint16(6, 0)
  head.setUint32(8, colors.length)
  return new Blob([head.buffer, ...blocks], { type: 'application/octet-stream' })
}
