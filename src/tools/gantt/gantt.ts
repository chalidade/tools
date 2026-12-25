// Pure logic for Gantt Chart: schedule tasks (start + duration, finish-to-start
// dependencies, optionally counting only working days — no weekends or the
// holidays handed in) and draw the chart as one SVG string, in the same way for
// the screen and for PNG/PDF. No DOM — so it can be checked with plain node.

export interface Task {
  id: string
  name: string
  owner: string
  /** YYYY-MM-DD: the day the task starts at the earliest. */
  start: string
  /** Days (working days when skipping days off). 0 = milestone. */
  days: number
  /** 0–100 */
  progress: number
  /** ids of tasks that must finish first. */
  deps: string[]
}

export interface Calendar {
  /** Skip Saturdays, Sundays and `off`. */
  working: boolean
  off: Set<string>
}

const MS = 86_400_000
const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
export const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
export const plus = (iso: string, n: number) => toIso(utc(iso) + n * MS)
export const diff = (a: string, b: string) => Math.round((utc(b) - utc(a)) / MS)
export const validIso = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && toIso(utc(s)) === s

export function isWorking(iso: string, cal: Calendar): boolean {
  if (!cal.working) return true
  const w = new Date(utc(iso)).getUTCDay()
  return w !== 0 && w !== 6 && !cal.off.has(iso)
}
/** The date itself if it is a working day, else the next one. */
export function onOrAfter(iso: string, cal: Calendar): string {
  let d = iso
  for (let i = 0; i < 400 && !isWorking(d, cal); i++) d = plus(d, 1)
  return d
}
/** Date `n` working days after `iso` (n ≥ 0; `iso` should be a working day). */
export function addWork(iso: string, n: number, cal: Calendar): string {
  let d = iso
  let left = n
  for (let i = 0; left > 0 && i < 4000; i++) {
    d = plus(d, 1)
    if (isWorking(d, cal)) left--
  }
  return d
}

export interface Span {
  start: string
  end: string
  milestone: boolean
}

/**
 * Real start and end of every task. A task starts on its own start date, or the
 * working day after its last predecessor ends, whichever is later. Dependencies
 * that would form a loop are ignored.
 */
export function schedule(tasks: Task[], cal: Calendar): Map<string, Span> {
  const byId = new Map(tasks.map((t) => [t.id, t]))
  const done = new Map<string, Span>()
  const busy = new Set<string>()
  const solve = (t: Task): Span => {
    const have = done.get(t.id)
    if (have) return have
    busy.add(t.id)
    let start = validIso(t.start) ? t.start : toIso(Date.now())
    const milestone = t.days <= 0
    for (const d of t.deps) {
      const p = byId.get(d)
      if (!p || p === t || busy.has(d)) continue
      const after = plus(solve(p).end, solve(p).milestone ? 0 : 1)
      if (after > start) start = after
    }
    busy.delete(t.id)
    if (!milestone) start = onOrAfter(start, cal)
    const end = milestone ? start : addWork(start, Math.max(1, Math.round(t.days)) - 1, cal)
    const span = { start, end, milestone }
    done.set(t.id, span)
    return span
  }
  tasks.forEach(solve)
  return done
}

export interface Range {
  from: string
  to: string
}
export function rangeOf(spans: Span[], today: string): Range {
  if (!spans.length) return { from: plus(today, -2), to: plus(today, 26) }
  let from = spans.reduce((a, s) => (s.start < a ? s.start : a), spans[0].start)
  let to = spans.reduce((a, s) => (s.end > a ? s.end : a), spans[0].end)
  from = plus(from, -2)
  to = plus(to, 3)
  if (diff(from, to) < 20) to = plus(from, 20)
  return { from, to }
}

export type Scale = 'day' | 'week' | 'month'
export const DAY_PX: Record<Scale, number> = { day: 28, week: 11, month: 3.6 }
export const LABEL_W = 230
const ROW = 30
const HEAD = 50

export interface Model {
  tasks: Task[]
  spans: Map<string, Span>
  range: Range
  scale: Scale
  cal: Calendar
  today: string
  /** Month names, short weekday letters. */
  months: string[]
  doneLabel: string
}

export interface Geometry {
  width: number
  height: number
  px: number
  x: (iso: string) => number
}

export function geometry(m: Model): Geometry {
  const px = DAY_PX[m.scale]
  const days = diff(m.range.from, m.range.to) + 1
  return { width: LABEL_W + days * px, height: HEAD + Math.max(1, m.tasks.length) * ROW + 8, px, x: (iso) => LABEL_W + diff(m.range.from, iso) * px }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const r1 = (n: number) => Math.round(n * 10) / 10
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)

export function ganttSvg(m: Model): string {
  const g = geometry(m)
  const { px } = g
  const out: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${r1(g.width)}" height="${r1(g.height)}" viewBox="0 0 ${r1(g.width)} ${r1(g.height)}" font-family="Geist, Arial, Helvetica, sans-serif" font-size="12">`,
    `<defs><marker id="ga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6b7280"/></marker></defs>`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
  ]
  const days = diff(m.range.from, m.range.to) + 1
  // Column shading and the header.
  let monthStart = 0
  for (let i = 0; i <= days; i++) {
    const iso = i < days ? plus(m.range.from, i) : ''
    const prev = i > 0 ? plus(m.range.from, i - 1) : ''
    if (i === days || (i > 0 && iso.slice(0, 7) !== prev.slice(0, 7))) {
      const x0 = LABEL_W + monthStart * px
      const w = (i - monthStart) * px
      const [y, mo] = prev.split('-').map(Number)
      if (w > 28) out.push(`<text x="${r1(x0 + 6)}" y="17" fill="#111827" font-weight="600">${esc(`${m.months[mo - 1]} ${y}`)}</text>`)
      out.push(`<path d="M${r1(x0)} 0V${r1(g.height)}" stroke="#d1d5db" stroke-width="1"/>`)
      monthStart = i
    }
    if (i === days) break
    const x = LABEL_W + i * px
    const dow = new Date(utcMs(iso)).getUTCDay()
    const off = !isWorking(iso, { working: true, off: m.cal.off }) // weekend or holiday, shown whatever the mode
    if (off) out.push(`<rect x="${r1(x)}" y="${HEAD}" width="${r1(px)}" height="${r1(g.height - HEAD)}" fill="#f3f4f6"/>`)
    if (m.scale === 'day') out.push(`<text x="${r1(x + px / 2)}" y="${HEAD - 8}" fill="${off ? '#9ca3af' : '#374151'}" font-size="10" text-anchor="middle">${+iso.slice(8)}</text>`)
    else if (m.scale === 'week' && dow === 1) out.push(`<text x="${r1(x + 2)}" y="${HEAD - 8}" fill="#374151" font-size="10">${+iso.slice(8)}</text><path d="M${r1(x)} ${HEAD - 18}V${r1(g.height)}" stroke="#e5e7eb"/>`)
  }
  out.push(`<path d="M0 ${HEAD}H${r1(g.width)}" stroke="#9ca3af"/>`)
  // Rows.
  m.tasks.forEach((t, i) => {
    const y = HEAD + i * ROW
    if (i % 2) out.push(`<rect x="0" y="${y}" width="${LABEL_W}" height="${ROW}" fill="#f9fafb"/>`)
    out.push(`<text x="10" y="${y + 19}" fill="#111827">${esc(clip(`${i + 1}. ${t.name}`, 26))}</text>`)
    if (t.owner) out.push(`<text x="${LABEL_W - 8}" y="${y + 19}" fill="#6b7280" font-size="10" text-anchor="end">${esc(clip(t.owner, 10))}</text>`)
  })
  out.push(`<path d="M${LABEL_W} 0V${r1(g.height)}" stroke="#9ca3af"/>`)
  // Dependencies, under the bars.
  const rowIdx = new Map(m.tasks.map((t, i) => [t.id, i]))
  for (const t of m.tasks) {
    const s = m.spans.get(t.id)
    if (!s) continue
    for (const d of t.deps) {
      const p = m.spans.get(d)
      const pi = rowIdx.get(d)
      if (!p || pi === undefined || d === t.id) continue
      const x1 = g.x(p.end) + (p.milestone ? 7 : px)
      const x2 = g.x(s.start) - (s.milestone ? 7 : 0) + (s.milestone ? 0 : 0)
      const y1 = HEAD + pi * ROW + ROW / 2
      const y2 = HEAD + rowIdx.get(t.id)! * ROW + ROW / 2
      if (x2 < x1 + 2) continue
      const bend = Math.max(x1 + 6, Math.min(x2 - 6, x1 + 10))
      out.push(`<path d="M${r1(x1)} ${r1(y1)}H${r1(bend)}V${r1(y2)}H${r1(x2)}" fill="none" stroke="#6b7280" stroke-width="1.2" marker-end="url(#ga)"/>`)
    }
  }
  // Bars.
  m.tasks.forEach((t, i) => {
    const s = m.spans.get(t.id)
    if (!s) return
    const cy = HEAD + i * ROW + ROW / 2
    if (s.milestone) {
      const cx = g.x(s.start) + px / 2
      out.push(`<path data-bar="${esc(t.id)}" d="M${r1(cx)} ${cy - 8}l8 8l-8 8l-8 -8z" fill="#b45309" stroke="#78350f" style="cursor:grab"/>`)
      return
    }
    const x = g.x(s.start)
    const w = (diff(s.start, s.end) + 1) * px
    const pr = Math.max(0, Math.min(100, t.progress))
    out.push(`<rect data-bar="${esc(t.id)}" x="${r1(x)}" y="${cy - 9}" width="${r1(w)}" height="18" rx="4" fill="#bfdbfe" stroke="#2563eb" style="cursor:grab"/>`)
    if (pr > 0) out.push(`<rect x="${r1(x)}" y="${cy - 9}" width="${r1((w * pr) / 100)}" height="18" rx="4" fill="#2563eb" pointer-events="none"/>`)
    if (w > 44) out.push(`<text x="${r1(x + w / 2)}" y="${cy + 4}" font-size="10" fill="${pr >= 50 ? '#ffffff' : '#1e3a8a'}" text-anchor="middle" pointer-events="none">${pr}%</text>`)
  })
  if (m.today >= m.range.from && m.today <= m.range.to) {
    const x = g.x(m.today) + px / 2
    out.push(`<path d="M${r1(x)} ${HEAD - 4}V${r1(g.height)}" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="4 3"/>`)
  }
  out.push('</svg>')
  return out.join('')
}
const utcMs = (iso: string) => utc(iso)

/** "1, 3" or "1;3" (row numbers) → ids of those tasks. */
export function depsFromNumbers(text: string, ids: string[]): string[] {
  return (text || '')
    .split(/[,;\s]+/)
    .map((s) => parseInt(s, 10))
    .filter((n) => n >= 1 && n <= ids.length)
    .map((n) => ids[n - 1])
}
