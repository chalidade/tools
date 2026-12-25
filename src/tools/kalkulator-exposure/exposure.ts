// Exposure value maths. EV at ISO 100 = log2(N² / t) − log2(ISO / 100).
// Keeping EV fixed, changing one of aperture, shutter or ISO gives the third.

export const APERTURES = [1, 1.2, 1.4, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22, 32]
/** Shutter speeds in seconds, longest first. */
export const SHUTTERS = [30, 25, 20, 15, 13, 10, 8, 6, 5, 4, 3.2, 2.5, 2, 1.6, 1.3, 1, 0.8, 0.6, 0.5, 0.4, 0.3, 1 / 4, 1 / 5, 1 / 6, 1 / 8, 1 / 10, 1 / 13, 1 / 15, 1 / 20, 1 / 25, 1 / 30, 1 / 40, 1 / 50, 1 / 60, 1 / 80, 1 / 100, 1 / 125, 1 / 160, 1 / 200, 1 / 250, 1 / 320, 1 / 400, 1 / 500, 1 / 640, 1 / 800, 1 / 1000, 1 / 1250, 1 / 1600, 1 / 2000, 1 / 2500, 1 / 3200, 1 / 4000, 1 / 5000, 1 / 6400, 1 / 8000]
export const ISOS = [50, 64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 25600]

export const ev100 = (n: number, t: number, iso: number) => Math.log2((n * n) / t) - Math.log2(iso / 100)

/** Shutter time for an aperture and ISO at a given EV100. */
export const shutterFor = (ev: number, n: number, iso: number) => (n * n) / 2 ** (ev + Math.log2(iso / 100))
export const apertureFor = (ev: number, t: number, iso: number) => Math.sqrt(t * 2 ** (ev + Math.log2(iso / 100)))
export const isoFor = (ev: number, n: number, t: number) => 100 * 2 ** (Math.log2((n * n) / t) - ev)

export function nearest(list: number[], v: number) {
  return list.reduce((best, x) => (Math.abs(Math.log2(x / v)) < Math.abs(Math.log2(best / v)) ? x : best), list[0])
}

/** "1/250", "0.5\"", "30\"", "2m 8s" for long exposures. */
export function shutterText(t: number) {
  if (t >= 60) {
    const m = Math.floor(t / 60)
    const s = Math.round(t - m * 60)
    return s ? `${m}m ${s}s` : `${m}m`
  }
  if (t >= 0.3) return `${Math.round(t * 10) / 10}"`
  return `1/${Math.round(1 / t)}`
}

/** Reads "1/250", "0.5", "2\"", "30s". */
export function parseShutter(s: string): number {
  const v = s.trim().replace(/[″"s]$/i, '').replace(',', '.')
  const m = /^1\s*\/\s*(\d+(?:\.\d+)?)$/.exec(v)
  if (m) return 1 / Number(m[1])
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : NaN
}

/** Typical scene brightness at ISO 100 (rounded guides, not a meter). */
export const SCENES: { ev: number; name: [string, string] }[] = [
  { ev: 16, name: ['Pasir/salju di terik matahari', 'Sand or snow in bright sun'] },
  { ev: 15, name: ['Cerah terik (aturan sunny 16)', 'Bright sun (sunny 16)'] },
  { ev: 14, name: ['Cerah berawan tipis', 'Hazy sun'] },
  { ev: 13, name: ['Berawan', 'Cloudy'] },
  { ev: 12, name: ['Mendung / di tempat teduh', 'Overcast or open shade'] },
  { ev: 10, name: ['Matahari terbenam', 'Sunset'] },
  { ev: 8, name: ['Dalam ruangan terang, kantor', 'Bright interior, office'] },
  { ev: 6, name: ['Rumah di malam hari', 'Home at night'] },
  { ev: 5, name: ['Jalan kota malam hari', 'City street at night'] },
  { ev: -3, name: ['Pemandangan di bawah bulan purnama', 'Landscape under a full moon'] },
  { ev: -6, name: ['Bima Sakti / langit berbintang', 'Milky Way / starry sky'] },
]
