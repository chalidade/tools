// Open Location Code ("Plus Code"): full 10-digit codes, cells of 1/8000° (≈ 14 m).
const ALPHABET = '23456789CFGHJMPQRVWX'
const RES = 8000

export function encodePlus(lat: number, lon: number): string {
  lat = Math.min(90 - 1e-9, Math.max(-90, lat))
  lon = ((((lon + 180) % 360) + 360) % 360) - 180
  let la = Math.floor((lat + 90) * RES + 1e-7)
  let lo = Math.floor((lon + 180) * RES + 1e-7)
  const out: string[] = []
  for (let i = 0; i < 5; i++) {
    out.unshift(ALPHABET[la % 20], ALPHABET[lo % 20])
    la = Math.floor(la / 20)
    lo = Math.floor(lo / 20)
  }
  const d = out.join('')
  return d.slice(0, 8) + '+' + d.slice(8)
}

/** Centre of a full Plus Code (first 10 digits used), or null. */
export function decodePlus(code: string): { lat: number; lon: number } | null {
  const c = code.trim().toUpperCase().split(/\s+/)[0] ?? ''
  if (!/^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,}$/.test(c)) return null
  const d = c.replace('+', '').slice(0, 10)
  let la = 0
  let lo = 0
  for (let i = 0; i < 10; i += 2) {
    la = la * 20 + ALPHABET.indexOf(d[i])
    lo = lo * 20 + ALPHABET.indexOf(d[i + 1])
  }
  return { lat: (la + 0.5) / RES - 90, lon: (lo + 0.5) / RES - 180 }
}
