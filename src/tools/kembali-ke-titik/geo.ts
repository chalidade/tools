// Bearing and distance between two GPS fixes (pure functions, no browser APIs).

export interface Pt {
  lat: number
  lng: number
}

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
const R = 6371008.8 // mean Earth radius, metres

/** Great-circle distance in metres (haversine). */
export function distanceM(a: Pt, b: Pt): number {
  const p1 = rad(a.lat)
  const p2 = rad(b.lat)
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Initial bearing from a to b, degrees clockwise from true north (0–360). */
export function bearingDeg(a: Pt, b: Pt): number {
  const p1 = rad(a.lat)
  const p2 = rad(b.lat)
  const dl = rad(b.lng - a.lng)
  const y = Math.sin(dl) * Math.cos(p2)
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)
  return (deg(Math.atan2(y, x)) + 360) % 360
}

/** "85 m" under a kilometre, "1,2 km" / "12 km" above (decimal mark per locale is left to the caller). */
export function formatDistance(m: number): { value: number; unit: 'm' | 'km' } {
  if (m < 1000) return { value: Math.round(m), unit: 'm' }
  return { value: m < 10000 ? Math.round(m / 100) / 10 : Math.round(m / 1000), unit: 'km' }
}

const POINTS = [
  ['U', 'N'],
  ['TL', 'NE'],
  ['T', 'E'],
  ['TG', 'SE'],
  ['S', 'S'],
  ['BD', 'SW'],
  ['B', 'W'],
  ['BL', 'NW'],
] as const

/** Eight-point compass name as [Indonesian, English]. */
export function cardinal(bearing: number): [string, string] {
  return [...POINTS[Math.round((((bearing % 360) + 360) % 360) / 45) % 8]] as [string, string]
}
