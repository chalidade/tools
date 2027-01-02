import { bandOf, toUtm, toDms } from '../konversi-koordinat-utm-lat-long/utm'
import { encodePlus } from './plus'

export interface Fix {
  lat: number
  lon: number
  /** metres, may be null when unknown */
  alt: number | null
  acc: number | null
}

export function formats(p: Fix) {
  const u = toUtm(p.lat, p.lon)
  return {
    decimal: `${p.lat.toFixed(6)}, ${p.lon.toFixed(6)}`,
    dms: `${toDms(p.lat, 'N', 'S')} ${toDms(p.lon, 'E', 'W')}`,
    utm: `${u.zone}${bandOf(p.lat)} ${Math.round(u.easting)} mE ${Math.round(u.northing)} mN`,
    plus: encodePlus(p.lat, p.lon),
  }
}

/** Digits spelled for reading over the phone: "6.2088" → "6 koma 2 0 8 8". */
export function speakDecimal(v: number, id: boolean) {
  const s = Math.abs(v).toFixed(4)
  const [a, b] = s.split('.')
  const dir = v < 0 ? (id ? 'minus' : 'minus') : ''
  return `${dir} ${a.split('').join(' ')} ${id ? 'koma' : 'point'} ${b.split('').join(' ')}`.trim()
}

export function shareText(p: Fix, id: boolean) {
  const f = formats(p)
  const lines = [
    id ? 'Lokasi saya:' : 'My location:',
    f.decimal,
    f.dms,
    `UTM ${f.utm}`,
    `Plus Code ${f.plus}`,
  ]
  if (p.alt != null) lines.push(`${id ? 'Ketinggian' : 'Altitude'} ± ${Math.round(p.alt)} m`)
  if (p.acc != null) lines.push(`${id ? 'Akurasi GPS' : 'GPS accuracy'} ± ${Math.round(p.acc)} m`)
  return lines.join('\n')
}
