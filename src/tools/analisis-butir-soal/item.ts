// Classical item analysis: difficulty (p), discrimination (upper − lower 27%),
// point-biserial, distractors, and KR-20 reliability.

export interface Parsed {
  names: string[]
  /** answers[student][item], upper-case letter or "1"/"0" */
  answers: string[][]
  key: string[] | null
  items: number
}

/** Reads rows pasted from a spreadsheet: a name, then one answer per item. */
export function parseSheet(text: string): Parsed {
  const rows = text
    .split(/\r?\n/)
    .map((l) => l.split(/\t|;|,/).map((c) => c.trim()))
    .filter((r) => r.some(Boolean))
  let key: string[] | null = null
  const names: string[] = []
  const answers: string[][] = []
  for (const r of rows) {
    const first = r[0].toLowerCase()
    if (/^(kunci|key|kunci jawaban|answer key)$/.test(first)) {
      key = r.slice(1).map((c) => c.toUpperCase())
      continue
    }
    // header row: "nama", "no 1 2 3" etc. — skip when every cell after the first is a number label
    if (/^(nama|name|no|siswa|student|nama (siswa|murid|lengkap)|(student|full) name)$/.test(first) && r.slice(1).every((c) => /^\d+$|^(s|soal|q)?\d+$/i.test(c))) continue
    names.push(r[0])
    answers.push(r.slice(1).map((c) => c.toUpperCase()))
  }
  const items = Math.max(0, ...answers.map((a) => a.length), key?.length ?? 0)
  return { names, answers, key, items }
}

const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1)

/** Item and test statistics; the upper and lower groups are `groupShare` of the students each. */
export function analyse(p: Parsed, groupShare = 0.27) {
  const n = p.answers.length
  const right = p.answers.map((a) =>
    Array.from({ length: p.items }, (_, j) => {
      const v = a[j] ?? ''
      if (p.key && p.key[j] && /^[A-E]$/.test(p.key[j])) return v === p.key[j] ? 1 : 0
      return v === '1' || v === 'BENAR' || v === 'TRUE' ? 1 : 0
    }),
  )
  const totals = right.map((r) => r.reduce<number>((x, y) => x + y, 0))
  const order = totals.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i)
  const g = Math.max(1, Math.round(n * groupShare))
  const upper = order.slice(0, g)
  const lower = order.slice(-g)
  const mT = mean(totals)
  const sdT = Math.sqrt(mean(totals.map((s) => (s - mT) ** 2)))
  const items = Array.from({ length: p.items }, (_, j) => {
    const col = right.map((r) => r[j])
    const pj = mean(col)
    const pu = mean(upper.map((i) => right[i][j]))
    const pl = mean(lower.map((i) => right[i][j]))
    const m1 = col.some((c) => c) ? mean(totals.filter((_, i) => col[i])) : 0
    const rpb = sdT > 0 && pj > 0 && pj < 1 ? ((m1 - mT) / sdT) * Math.sqrt(pj / (1 - pj)) : 0
    const opts: Record<string, { all: number; upper: number; lower: number }> = {}
    p.answers.forEach((a, i) => {
      const v = a[j]
      if (!v || !/^[A-E]$/.test(v)) return
      opts[v] ??= { all: 0, upper: 0, lower: 0 }
      opts[v].all++
      if (upper.includes(i)) opts[v].upper++
      if (lower.includes(i)) opts[v].lower++
    })
    return { p: pj, d: pu - pl, rpb, opts, key: p.key?.[j] }
  })
  const k = p.items
  const sumPq = items.reduce((a, it) => a + it.p * (1 - it.p), 0)
  const kr20 = k > 1 && sdT > 0 ? (k / (k - 1)) * (1 - sumPq / (sdT * sdT)) : 0
  return { totals, items, kr20, mean: mT, sd: sdT, groupSize: g, n }
}

export const difficulty = (p: number): 'hard' | 'medium' | 'easy' => (p < 0.3 ? 'hard' : p <= 0.7 ? 'medium' : 'easy')
/** Ebel's discrimination bands. */
export const discrimination = (d: number): 'excellent' | 'good' | 'fair' | 'poor' => (d >= 0.4 ? 'excellent' : d >= 0.3 ? 'good' : d >= 0.2 ? 'fair' : 'poor')
