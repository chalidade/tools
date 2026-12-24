// Running pace maths. Times are seconds, distances kilometres.

/** "1:45:30", "45:30", "45" (minutes) or "45m 30s" → seconds; NaN when unreadable. */
export function parseTime(s: string): number {
  const t = s.trim().replace(',', '.')
  if (!t) return NaN
  const hms = t.match(/^(?:(\d+)\s*j(?:am)?\s*)?(?:(\d+(?:\.\d+)?)\s*m(?:nt|in)?\s*)?(?:(\d+(?:\.\d+)?)\s*d(?:et)?s?|(\d+(?:\.\d+)?)\s*s)?$/i)
  if (/[a-z]/i.test(t) && hms) return (Number(hms[1] ?? 0) * 3600) + Number(hms[2] ?? 0) * 60 + Number(hms[3] ?? hms[4] ?? 0)
  const parts = t.split(':').map(Number)
  if (parts.some((x) => !Number.isFinite(x) || x < 0)) return NaN
  if (parts.length === 1) return parts[0] * 60
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return NaN
}

/** Seconds → "h:mm:ss" or "m:ss". */
export function fmtTime(sec: number, forceHours = false): string {
  if (!Number.isFinite(sec) || sec < 0) return '–'
  const r = Math.round(sec)
  const h = Math.floor(r / 3600)
  const m = Math.floor((r % 3600) / 60)
  const s = r % 60
  const ss = String(s).padStart(2, '0')
  return h || forceHours ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

export const MILE = 1.609344

/** Riegel's endurance model: T2 = T1 × (D2/D1)^k, k ≈ 1.06. */
export const riegel = (t1: number, d1: number, d2: number, k = 1.06) => t1 * (d2 / d1) ** k

export const RACES: { km: number; name: [string, string] }[] = [
  { km: 5, name: ['5K', '5K'] },
  { km: 10, name: ['10K', '10K'] },
  { km: 21.0975, name: ['Half marathon', 'Half marathon'] },
  { km: 42.195, name: ['Maraton', 'Marathon'] },
]
