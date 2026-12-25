// Sun position (NOAA's simplified algorithm, about 0.1° for 1800–2100):
// altitude and azimuth (from true north, clockwise) at a UTC instant for a
// latitude/longitude, plus the shadow an object casts.

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

export function sunAt(utcMs: number, lat: number, lng: number) {
  const jd = utcMs / 86400000 + 2440587.5
  const T = (jd - 2451545) / 36525
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T)
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T)
  const C = Math.sin(rad(M)) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(rad(2 * M)) * (0.019993 - 0.000101 * T) + Math.sin(rad(3 * M)) * 0.000289
  const trueLong = L0 + C
  const omega = 125.04 - 1934.136 * T
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(rad(omega))
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60
  const eps = eps0 + 0.00256 * Math.cos(rad(omega))
  const decl = Math.asin(Math.sin(rad(eps)) * Math.sin(rad(lambda)))
  const y = Math.tan(rad(eps / 2)) ** 2
  const eqTime = 4 * deg(y * Math.sin(2 * rad(L0)) - 2 * e * Math.sin(rad(M)) + 4 * e * y * Math.sin(rad(M)) * Math.cos(2 * rad(L0)) - 0.5 * y * y * Math.sin(4 * rad(L0)) - 1.25 * e * e * Math.sin(2 * rad(M)))
  const minutes = (((utcMs / 60000) % 1440) + 1440) % 1440
  const tst = (minutes + eqTime + 4 * lng + 1440) % 1440
  const ha = rad(tst / 4 < 0 ? tst / 4 + 180 : tst / 4 - 180)
  const phi = rad(lat)
  const cosZen = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(ha)
  const zen = Math.acos(Math.max(-1, Math.min(1, cosZen)))
  let alt = 90 - deg(zen)
  // Atmospheric refraction near the horizon.
  if (alt > -0.575 && alt < 85) {
    const te = Math.tan(rad(alt))
    alt += (alt > 5 ? 58.1 / te - 0.07 / te ** 3 + 0.000086 / te ** 5 : 1735 + alt * (-518.2 + alt * (103.4 + alt * (-12.79 + alt * 0.711)))) / 3600
  }
  const az = (deg(Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi))) + 180) % 360
  return { alt, az, decl: deg(decl) }
}

/** Shadow of an object `h` tall: length and the compass direction it points to. */
export function shadow(h: number, alt: number, az: number) {
  if (alt <= 0.5) return null
  return { length: h / Math.tan(rad(alt)), dir: (az + 180) % 360 }
}

const POINTS: [string, string][] = [['U', 'N'], ['TL', 'NE'], ['T', 'E'], ['TG', 'SE'], ['S', 'S'], ['BD', 'SW'], ['B', 'W'], ['BL', 'NW']]
export const compass = (d: number, en: boolean) => POINTS[Math.round(d / 45) % 8][en ? 1 : 0]
