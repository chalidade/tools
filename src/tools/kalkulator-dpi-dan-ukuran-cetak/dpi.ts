// Pixels, print size and DPI: px = cm ÷ 2.54 × dpi. Plus the DPI stored in a
// JPEG (JFIF header) or PNG (pHYs chunk), when the file has one.

export const CM_PER_IN = 2.54
export const pxFor = (cm: number, dpi: number) => Math.round((cm / CM_PER_IN) * dpi)
export const cmFor = (px: number, dpi: number) => (px / dpi) * CM_PER_IN
export const dpiFor = (px: number, cm: number) => (cm > 0 ? px / (cm / CM_PER_IN) : 0)

export interface Paper {
  name: [string, string]
  w: number
  h: number
}
/** Width × height in cm, portrait. */
export const PAPERS: Paper[] = [
  { name: ['2R (6×9)', '2R (6×9)'], w: 6.4, h: 8.9 },
  { name: ['3R', '3R'], w: 8.9, h: 12.7 },
  { name: ['4R', '4R'], w: 10.2, h: 15.2 },
  { name: ['5R', '5R'], w: 12.7, h: 17.8 },
  { name: ['8R', '8R'], w: 20.3, h: 25.4 },
  { name: ['10R', '10R'], w: 25.4, h: 30.5 },
  { name: ['A6', 'A6'], w: 10.5, h: 14.8 },
  { name: ['A5', 'A5'], w: 14.8, h: 21 },
  { name: ['A4', 'A4'], w: 21, h: 29.7 },
  { name: ['A3', 'A3'], w: 29.7, h: 42 },
  { name: ['A3+', 'A3+'], w: 32.9, h: 48.3 },
  { name: ['A2', 'A2'], w: 42, h: 59.4 },
  { name: ['A1', 'A1'], w: 59.4, h: 84.1 },
  { name: ['A0', 'A0'], w: 84.1, h: 118.9 },
  { name: ['F4', 'F4'], w: 21.5, h: 33 },
  { name: ['Kartu nama', 'Business card'], w: 5.5, h: 9 },
  { name: ['Pasfoto 3×4', 'ID photo 3×4'], w: 3, h: 4 },
  { name: ['Pasfoto 4×6', 'ID photo 4×6'], w: 4, h: 6 },
]

/** Quality of a print at this DPI, viewed at reading distance. */
export function grade(dpi: number): 'great' | 'good' | 'poster' | 'low' {
  if (dpi >= 290) return 'great'
  if (dpi >= 200) return 'good'
  if (dpi >= 120) return 'poster'
  return 'low'
}

/** DPI written in the file's header, if any. */
export function embeddedDpi(b: Uint8Array): number | null {
  // JPEG: FF D8, then segments; APP0 "JFIF\0" holds units + density.
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i + 4 < b.length && b[i] === 0xff) {
      const marker = b[i + 1]
      const len = (b[i + 2] << 8) | b[i + 3]
      if (marker === 0xe0 && b[i + 4] === 0x4a && b[i + 5] === 0x46 && b[i + 6] === 0x49 && b[i + 7] === 0x46) {
        const units = b[i + 11]
        const x = (b[i + 12] << 8) | b[i + 13]
        if (units === 1 && x > 1) return x
        if (units === 2 && x > 1) return Math.round(x * CM_PER_IN)
        return null
      }
      if (marker === 0xda) break
      i += 2 + len
    }
    return null
  }
  // PNG: 8-byte signature, then chunks; pHYs = pixels per metre.
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    let i = 8
    const u32 = (k: number) => ((b[k] << 24) | (b[k + 1] << 16) | (b[k + 2] << 8) | b[k + 3]) >>> 0
    while (i + 8 < b.length) {
      const len = u32(i)
      const type = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7])
      if (type === 'pHYs') return b[i + 16] === 1 ? Math.round(u32(i + 8) * 0.0254) : null
      if (type === 'IDAT' || type === 'IEND') break
      i += 12 + len
    }
  }
  return null
}
