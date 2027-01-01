// Deep groove ball bearing codes: series 60, 62, 63, 68, 69 (bore codes
// 00–20), the bore rule (00 = 10, 01 = 12, 02 = 15, 03 = 17, 04+ = code × 5
// mm), ISO 15 dimension series for outer diameter and width, and the
// common suffixes. Load ratings are left to the catalogue: they differ by
// maker.

export const bore = (code: number) => (code === 0 ? 10 : code === 1 ? 12 : code === 2 ? 15 : code === 3 ? 17 : code * 5)

/** [outer diameter, width] in mm per series, indexed by bore code 0–20. */
export const DIMS: Record<string, [number, number][]> = {
  '60': [[26, 8], [28, 8], [32, 9], [35, 10], [42, 12], [47, 12], [55, 13], [62, 14], [68, 15], [75, 16], [80, 16], [90, 18], [95, 18], [100, 18], [110, 20], [115, 20], [125, 22], [130, 22], [140, 24], [145, 24], [150, 24]],
  '62': [[30, 9], [32, 10], [35, 11], [40, 12], [47, 14], [52, 15], [62, 16], [72, 17], [80, 18], [85, 19], [90, 20], [100, 21], [110, 22], [120, 23], [125, 24], [130, 25], [140, 26], [150, 28], [160, 30], [170, 32], [180, 34]],
  '63': [[35, 11], [37, 12], [42, 13], [47, 14], [52, 15], [62, 17], [72, 19], [80, 21], [90, 23], [100, 25], [110, 27], [120, 29], [130, 31], [140, 33], [150, 35], [160, 37], [170, 39], [180, 41], [190, 43], [200, 45], [215, 47]],
  '69': [[22, 6], [24, 6], [28, 7], [30, 7], [37, 9], [42, 9], [47, 9], [55, 10], [62, 12], [68, 12], [72, 12], [80, 13], [85, 13], [90, 13], [100, 16], [105, 16], [110, 16], [120, 18], [125, 18], [130, 18], [140, 20]],
  '68': [[19, 5], [21, 5], [24, 5], [26, 5], [32, 7], [37, 7], [42, 7], [47, 7], [52, 7], [58, 7], [65, 7], [72, 9], [78, 10], [85, 10], [90, 10], [95, 10], [100, 10], [110, 13], [115, 13], [120, 13], [125, 13]],
}

/** Plain-language meaning of the common suffixes, [id, en] pairs. */
export function suffixNotes(suffix: string): [string, string][] {
  let x = suffix.toUpperCase().replace(/[\s\-/]/g, '')
  const out: [string, string][] = []
  const take = (re: RegExp, id: string, en: string) => { if (re.test(x)) { out.push([id, en]); x = x.replace(re, '') } }
  take(/2RSH|2RS1|2RS|LLU|DDU|2RSR/, 'Seal karet di kedua sisi (tahan debu dan air, sudah terisi gemuk)', 'Rubber seals on both sides (dust and water resistant, greased for life)')
  take(/ZZ|2Z/, 'Tutup logam (shield) di kedua sisi', 'Metal shields on both sides')
  take(/RS|LU|DU/, 'Seal karet di satu sisi', 'Rubber seal on one side')
  take(/NR/, 'Alur snap ring dengan cincinnya', 'Snap ring groove with the ring fitted')
  take(/C3/, 'Celah dalam lebih besar dari normal (C3), untuk panas atau putaran tinggi', 'Internal clearance larger than normal (C3), for heat or high speed')
  take(/C4/, 'Celah dalam jauh lebih besar (C4)', 'Much larger internal clearance (C4)')
  take(/C2/, 'Celah dalam lebih kecil dari normal (C2)', 'Internal clearance smaller than normal (C2)')
  take(/Z/, 'Tutup logam di satu sisi', 'Metal shield on one side')
  take(/N/, 'Alur snap ring di cincin luar', 'Snap ring groove on the outer ring')
  return out
}

export interface Decoded { series: string; code: number; d: number; D: number; B: number; suffix: string }

/** "6205-2RS C3" → series 62, bore 25 × 52 × 15, suffix "-2RS C3"; null when not a known deep groove code. */
export function decode(raw: string): Decoded | null {
  const m = raw.trim().toUpperCase().match(/^(6[0238]|69)(\d{2})(.*)$/)
  if (!m) return null
  const series = m[1]
  const code = Number(m[2])
  const row = DIMS[series]?.[code]
  if (!row) return null
  return { series, code, d: bore(code), D: row[0], B: row[1], suffix: m[3].trim() }
}

/** Basic rating life L10 in millions of revolutions: (C/P)^p, p = 3 for ball and 10/3 for roller bearings. */
export const l10 = (C: number, P: number, roller = false) => (P > 0 ? (C / P) ** (roller ? 10 / 3 : 3) : 0)
