// Defect tally per type and time slot, and its totals.

export interface Sheet {
  title: string
  line: string
  date: string
  defects: { id: string; name: string }[]
  slots: string[]
  /** Counts by `<defect id>:<slot index>`. */
  counts: Record<string, number>
  /** Units checked by slot index, as typed. */
  checked: Record<string, string>
}

export const cell = (defect: string, slot: number) => `${defect}:${slot}`
export const countAt = (s: Pick<Sheet, 'counts'>, defect: string, slot: number) => s.counts[cell(defect, slot)] ?? 0

export interface Summary {
  /** Totals in the order of `defects`. */
  byDefect: number[]
  /** Totals in the order of `slots`. */
  bySlot: number[]
  total: number
  checked: number
  /** Defects per million units checked, or null when nothing was checked. */
  dppm: number | null
}

export function summarize(s: Pick<Sheet, 'defects' | 'slots' | 'counts' | 'checked'>): Summary {
  const byDefect = s.defects.map((d) => s.slots.reduce((a, _, i) => a + countAt(s, d.id, i), 0))
  const bySlot = s.slots.map((_, i) => s.defects.reduce((a, d) => a + countAt(s, d.id, i), 0))
  const total = byDefect.reduce((a, b) => a + b, 0)
  const checked = s.slots.reduce((a, _, i) => a + (Number(s.checked[i]) || 0), 0)
  return { byDefect, bySlot, total, checked, dppm: checked > 0 ? Math.round((total / checked) * 1e6) : null }
}
