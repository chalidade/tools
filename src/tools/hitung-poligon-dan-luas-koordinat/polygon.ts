// Closed traverse from a list of points: area by the shoelace formula,
// perimeter, each side's length and bearing (azimuth from grid north,
// clockwise), and interior angles. Points are plane coordinates in metres
// (local, UTM) — geographic ones are projected to one UTM zone first.

import { toUtm } from '@/tools/konversi-koordinat-utm-lat-long/utm'

export interface Pt { name: string; x: number; y: number }

/** "P1, 123.4, 567.8" or "123.4 567.8" per line; returns points and bad line numbers. */
export function parsePoints(text: string, geo: boolean) {
  const pts: Pt[] = []
  const bad: number[] = []
  let zone: number | undefined
  text.split(/\r?\n/).forEach((line, i) => {
    const l = line.trim()
    if (!l || l.startsWith('#')) return
    const parts = l.split(/[\s,;\t]+/).filter(Boolean)
    const nums = parts.filter((p) => /^-?\d+(\.\d+)?$/.test(p)).map(Number)
    const name = parts.find((p) => !/^-?\d+(\.\d+)?$/.test(p)) ?? `P${pts.length + 1}`
    if (nums.length < 2) return bad.push(i + 1)
    let [x, y] = nums.slice(-2)
    if (geo) {
      // Geographic: "lat, lon" (the usual order from map apps).
      const [lat, lon] = nums.slice(-2)
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return bad.push(i + 1)
      const u = toUtm(lat, lon, zone)
      zone = u.zone
      x = u.easting
      y = u.hemi === 'S' ? u.northing - 10_000_000 : u.northing
    }
    pts.push({ name, x, y })
  })
  return { pts, bad, zone }
}

export const bearing = (a: Pt, b: Pt) => ((Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI + 360) % 360

export function dms(d: number) {
  let deg = Math.floor(d)
  let min = Math.floor((d - deg) * 60)
  let sec = Math.round(((d - deg) * 60 - min) * 60)
  if (sec === 60) { sec = 0; min++ }
  if (min === 60) { min = 0; deg++ }
  return `${deg}°${String(min).padStart(2, '0')}'${String(sec).padStart(2, '0')}"`
}

export function traverse(pts: Pt[]) {
  const n = pts.length
  let twice = 0
  const sides = pts.map((a, i) => {
    const b = pts[(i + 1) % n]
    twice += a.x * b.y - b.x * a.y
    return { from: a.name, to: b.name, length: Math.hypot(b.x - a.x, b.y - a.y), bearing: bearing(a, b) }
  })
  const area = Math.abs(twice) / 2
  const cw = twice < 0
  // Interior angle at each vertex from the bearings of the two sides.
  const angles = pts.map((_, i) => {
    const back = (sides[(i - 1 + n) % n].bearing + 180) % 360
    const fwd = sides[i].bearing
    const a = cw ? (back - fwd + 360) % 360 : (fwd - back + 360) % 360
    return a
  })
  const cx = pts.reduce((s, p) => s + p.x, 0) / (n || 1)
  const cy = pts.reduce((s, p) => s + p.y, 0) / (n || 1)
  return { area, perimeter: sides.reduce((s, x) => s + x.length, 0), sides, angles, centroid: { x: cx, y: cy } }
}
