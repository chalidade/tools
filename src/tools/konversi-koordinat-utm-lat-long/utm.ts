// WGS84 latitude/longitude ⇄ UTM with Krüger's series to the 3rd order in n
// (sub-millimetre inside a zone), as given on Wikipedia's "Universal
// Transverse Mercator coordinate system" page after Karney (2011).

const a = 6378.137 // km
const f = 1 / 298.257223563
const N0_S = 10000 // km false northing in the south
const E0 = 500 // km
const k0 = 0.9996

const n = f / (2 - f)
const A = (a / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64)
const alpha = [n / 2 - (2 / 3) * n ** 2 + (5 / 16) * n ** 3, (13 / 48) * n ** 2 - (3 / 5) * n ** 3, (61 / 240) * n ** 3]
const beta = [n / 2 - (2 / 3) * n ** 2 + (37 / 96) * n ** 3, (1 / 48) * n ** 2 + (1 / 15) * n ** 3, (17 / 480) * n ** 3]
const delta = [2 * n - (2 / 3) * n ** 2 - 2 * n ** 3, (7 / 3) * n ** 2 - (8 / 5) * n ** 3, (56 / 15) * n ** 3]

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

export interface Utm {
  zone: number
  /** 'N' or 'S' hemisphere. */
  hemi: 'N' | 'S'
  easting: number
  northing: number
}

export const zoneOf = (lon: number) => Math.min(60, Math.max(1, Math.floor((lon + 180) / 6) + 1))
export const centralMeridian = (zone: number) => zone * 6 - 183

/** Latitude band letter C–X (for display, e.g. "49M"). */
export function bandOf(lat: number) {
  const bands = 'CDEFGHJKLMNPQRSTUVWX'
  return bands[Math.min(19, Math.max(0, Math.floor((lat + 80) / 8)))]
}

export function toUtm(lat: number, lon: number, forceZone?: number): Utm {
  const zone = forceZone ?? zoneOf(lon)
  const phi = rad(lat)
  const dl = rad(lon - centralMeridian(zone))
  const s = Math.sin(phi)
  const t = Math.sinh(Math.atanh(s) - ((2 * Math.sqrt(n)) / (1 + n)) * Math.atanh(((2 * Math.sqrt(n)) / (1 + n)) * s))
  const xi_ = Math.atan(t / Math.cos(dl))
  const eta_ = Math.atanh(Math.sin(dl) / Math.sqrt(1 + t * t))
  let E = eta_
  let N = xi_
  for (let j = 1; j <= 3; j++) {
    E += alpha[j - 1] * Math.cos(2 * j * xi_) * Math.sinh(2 * j * eta_)
    N += alpha[j - 1] * Math.sin(2 * j * xi_) * Math.cosh(2 * j * eta_)
  }
  const easting = (E0 + k0 * A * E) * 1000
  const northing = ((lat < 0 ? N0_S : 0) + k0 * A * N) * 1000
  return { zone, hemi: lat < 0 ? 'S' : 'N', easting, northing }
}

export function fromUtm({ zone, hemi, easting, northing }: Utm) {
  const xi = (northing / 1000 - (hemi === 'S' ? N0_S : 0)) / (k0 * A)
  const eta = (easting / 1000 - E0) / (k0 * A)
  let xi_ = xi
  let eta_ = eta
  for (let j = 1; j <= 3; j++) {
    xi_ -= beta[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta)
    eta_ -= beta[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta)
  }
  const chi = Math.asin(Math.sin(xi_) / Math.cosh(eta_))
  let phi = chi
  for (let j = 1; j <= 3; j++) phi += delta[j - 1] * Math.sin(2 * j * chi)
  const lon = centralMeridian(zone) + deg(Math.atan(Math.sinh(eta_) / Math.cos(xi_)))
  return { lat: deg(phi), lon }
}

/** "-6.2", "6°12'30\"S", "106 49 30 E" → decimal degrees; NaN if unreadable. */
export function parseAngle(s: string): number {
  const str = s.trim().toUpperCase().replace(/,/g, '.')
  if (!str) return NaN
  const neg = str.startsWith('-') || /[SWB]$/.test(str) || /^[SWB]/.test(str)
  const nums = str.match(/\d+(?:\.\d+)?/g)
  if (!nums) return NaN
  const [d, m = '0', sec = '0'] = nums
  const v = Number(d) + Number(m) / 60 + Number(sec) / 3600
  return neg ? -v : v
}

export function toDms(v: number, pos: string, negc: string) {
  const sign = v < 0 ? negc : pos
  const x = Math.abs(v)
  let d = Math.floor(x)
  let m = Math.floor((x - d) * 60)
  let s = Math.round(((x - d) * 60 - m) * 60 * 100) / 100
  if (s >= 60) {
    s -= 60
    m++
  }
  if (m >= 60) {
    m -= 60
    d++
  }
  return `${d}°${m}′${s.toFixed(2)}″${sign}`
}
