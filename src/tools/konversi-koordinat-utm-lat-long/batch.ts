// Coordinate lists, one point per line, to CSV lines.

import { fromUtm, parseAngle, toUtm } from './utm'

export const r2 = (v: number) => v.toFixed(2)
export const r7 = (v: number) => v.toFixed(7)

/**
 * One line of a coordinate list → one CSV line, or null when it can't be read.
 * To UTM: "lat lon" → lat,lon,zone,easting,northing. To lat/long: "zone E N"
 * or "E N" (then `zone` and `hemi` apply) → zone,easting,northing,lat,lon.
 */
export function convertLine(line: string, dir: 'toUtm' | 'toGeo', zone: number, hemi: 'N' | 'S'): string | null {
  const parts = line.split(/[;\t,]\s*|\s+/).filter(Boolean)
  if (dir === 'toUtm') {
    if (parts.length < 2) return null
    const lat = parseAngle(parts[0])
    const lon = parseAngle(parts[1])
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 84 || Math.abs(lon) > 180) return null
    const u = toUtm(lat, lon)
    return [r7(lat), r7(lon), `${u.zone}${u.hemi}`, r2(u.easting), r2(u.northing)].join(',')
  }
  // "49M 612345 9212345" (band letter) or "49S …" (hemisphere, as this tool
  // writes it: S is south here, not the band S of 32–40° N).
  let z = zone
  let h = hemi
  let nums = parts
  const zm = parts[0]?.match(/^(\d{1,2})([A-Z])?$/i)
  if (parts.length >= 3 && zm) {
    z = Number(zm[1])
    if (zm[2]) h = /[N-RT-Z]/i.test(zm[2]) ? 'N' : 'S'
    nums = parts.slice(1)
  }
  const e = Number(nums[0])
  const n = Number(nums[1])
  if (!Number.isFinite(e) || !Number.isFinite(n) || z < 1 || z > 60) return null
  const g = fromUtm({ zone: z, hemi: h, easting: e, northing: n })
  return [`${z}${h}`, r2(e), r2(n), r7(g.lat), r7(g.lon)].join(',')
}
