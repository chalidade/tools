// Monthly shift roster from a repeating pattern, one offset per nurse so the
// shifts spread across the team. Codes: P pagi, S sore/siang, M malam,
// L libur, C cuti (manual only).

export type Shift = 'P' | 'S' | 'M' | 'L' | 'C'
export const CYCLE: Shift[] = ['P', 'S', 'M', 'L', 'C']

export const PATTERNS: Record<string, { label: [string, string]; seq: Shift[] }> = {
  ppssmmll: { label: ['P-P-S-S-M-M-L-L (8 hari)', 'D-D-E-E-N-N-O-O (8 days)'], seq: ['P', 'P', 'S', 'S', 'M', 'M', 'L', 'L'] },
  pssmml: { label: ['P-S-S-M-M-L (6 hari)', 'D-E-E-N-N-O (6 days)'], seq: ['P', 'S', 'S', 'M', 'M', 'L'] },
  psml: { label: ['P-S-M-L (4 hari)', 'D-E-N-O (4 days)'], seq: ['P', 'S', 'M', 'L'] },
  pppssmmll: { label: ['P-P-P-S-S-M-M-L-L (9 hari)', 'D-D-D-E-E-N-N-O-O (9 days)'], seq: ['P', 'P', 'P', 'S', 'S', 'M', 'M', 'L', 'L'] },
}

export function generate(nurses: number, days: number, seq: Shift[], startOffset = 0): Shift[][] {
  return Array.from({ length: nurses }, (_, n) => {
    const off = Math.round((n * seq.length) / Math.max(1, nurses)) + startOffset
    return Array.from({ length: days }, (_, d) => seq[(d + off) % seq.length])
  })
}

export function coverage(grid: Shift[][], days: number) {
  return Array.from({ length: days }, (_, d) => {
    const c: Record<Shift, number> = { P: 0, S: 0, M: 0, L: 0, C: 0 }
    for (const row of grid) c[row[d] ?? 'L']++
    return c
  })
}

/** Rule check: night shift followed directly by a morning shift. */
export function violations(row: Shift[]) {
  const out: number[] = []
  for (let d = 1; d < row.length; d++) if (row[d - 1] === 'M' && (row[d] === 'P' || row[d] === 'S')) out.push(d)
  return out
}
