export interface Bar {
  label: string
  value: number
  share: number
  cum: number
  /** Inside the "vital few" (cumulative share up to and including the bar that crosses the cut-off). */
  vital: boolean
}

/** Sorted bars with share and cumulative %, "Lain-lain"/"Other" kept last as Pareto charts do. */
export function pareto(items: { label: string; value: number }[], cutoff = 80, otherNames = ['lain-lain', 'lainnya', 'other', 'others']): Bar[] {
  const clean = items.filter((i) => i.value > 0)
  const other = clean.filter((i) => otherNames.includes(i.label.trim().toLowerCase()))
  const main = clean.filter((i) => !other.includes(i)).sort((a, b) => b.value - a.value)
  const all = [...main, ...other]
  const total = all.reduce((a, b) => a + b.value, 0)
  let cum = 0
  let crossed = false
  return all.map((i) => {
    const before = cum
    cum += i.value
    const vital = !crossed && (before / total) * 100 < cutoff
    if ((cum / total) * 100 >= cutoff) crossed = true
    return { label: i.label, value: i.value, share: (i.value / total) * 100, cum: (cum / total) * 100, vital }
  })
}

/** "1.200" and "1,200" are twelve hundred: counts come in thousands more often than in thousandths. */
const count = (s: string) => Number(/^[1-9]\d{0,2}(?:([.,])\d{3})(?:\1\d{3})*$/.test(s) ? s.replace(/[.,]/g, '') : s.replace(',', '.'))

/** "Gores 23", "Gores;23", "Gores\t23" lines → items (same labels added up). */
export function parseLines(text: string): { label: string; value: number }[] {
  const m = new Map<string, number>()
  for (const line of text.split(/\r?\n/)) {
    const mm = line.trim().match(/^(.*?)[\s;:,\t]+(\d+(?:[.,]\d+)*)$/)
    if (!mm) continue
    const label = mm[1].trim()
    m.set(label, (m.get(label) ?? 0) + (count(mm[2]) || 0))
  }
  return [...m].map(([label, value]) => ({ label, value }))
}
