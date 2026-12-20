// Courier delivery list kept on this device. Rekap COD & Setoran reads the
// same storage key to pull in the COD parcels.

export type StopState = 'open' | 'done' | 'failed'

export interface Stop {
  id: string
  resi: string
  name: string
  address: string
  phone: string
  cod: number
  note: string
  state: StopState
  at?: number
}

export const ANTAR_KEY = 'daftar-antar'

export function readStops(): Stop[] {
  try {
    const raw = localStorage.getItem(ANTAR_KEY)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

const enc = encodeURIComponent

export const mapsSearch = (address: string) => `https://www.google.com/maps/search/?api=1&query=${enc(address)}`

/** One Google Maps route through the open stops in order (Maps takes up to 9 waypoints). */
export function mapsRoute(stops: Stop[]) {
  const list = stops.filter((s) => s.state === 'open' && s.address.trim()).slice(0, 10)
  if (!list.length) return ''
  const dest = list[list.length - 1].address
  const way = list.slice(0, -1).map((s) => s.address)
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${enc(dest)}${way.length ? `&waypoints=${enc(way.join('|'))}` : ''}`
}

export const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${enc(text)}`

/** "Name, address, 0812…, 150000" per line → stops (phone and amount found anywhere). */
export function parseLines(text: string, id: () => string): Stop[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const phone = line.match(/(\+?62|0)8[\d\s-]{7,13}\d/)?.[0] ?? ''
      let rest = phone ? line.replace(phone, '') : line
      const codM = rest.match(/(?:cod|rp)\s*[:.]?\s*([\d.,]+)(?:\s*(rb|ribu|k))?/i)
      let cod = 0
      if (codM) {
        cod = Number(codM[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'))
        if (codM[2]) cod *= 1000
        rest = rest.replace(codM[0], '')
      }
      const parts = rest.split(/[;|,]/).map((p) => p.trim()).filter(Boolean)
      const looksAddress = (p: string) => /\d/.test(p) || /^(jl|jln|jalan|gg|gang|komp|kompleks|perum|blok|dusun|desa|kp|kampung)\b/i.test(p)
      const name = parts.length > 1 && !looksAddress(parts[0]) ? parts.shift()! : ''
      return { id: id(), resi: '', name, address: parts.join(', '), phone: phone.replace(/[\s-]/g, ''), cod: Number.isFinite(cod) ? cod : 0, note: '', state: 'open' as const }
    })
}
