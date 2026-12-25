// Pure logic for Notulen Rapat: the minutes model, the blocks both exports
// are drawn from, and the WhatsApp text of the follow-up list. No DOM, no
// libraries — so it can be checked with plain node.

export interface Action {
  id: string
  task: string
  pic: string
  /** YYYY-MM-DD or '' */
  due: string
}

export interface Minutes {
  title: string
  date: string
  time: string
  place: string
  chair: string
  notetaker: string
  attendees: string
  agenda: string
  discussion: string
  decisions: string
  actions: Action[]
}

export const newId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/-/g, '').slice(0, 10)

export function emptyMinutes(today = ''): Minutes {
  return { title: '', date: today, time: '', place: '', chair: '', notetaker: '', attendees: '', agenda: '', discussion: '', decisions: '', actions: [] }
}

/** Non-empty trimmed lines, with a leading "-", "*", "•" or "1." removed. */
export function lines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter(Boolean)
}

/** "2026-12-24" → "24 Des 2026" (id) / "24 Dec 2026" (en). Empty for anything else. */
export function dateText(iso: string, loc = 'id-ID'): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return ''
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export interface Labels {
  date: string
  time: string
  place: string
  chair: string
  notetaker: string
  attendees: string
  agenda: string
  discussion: string
  decisions: string
  actions: string
  task: string
  pic: string
  due: string
  followUp: string
}

export type Block =
  | { t: 'title'; text: string }
  | { t: 'facts'; rows: [string, string][] }
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[]; numbered?: boolean }
  | { t: 'table'; head: string[]; rows: string[][]; widths: number[] }

/** The document both PDF and DOCX are written from. Empty sections are left out. */
export function blocks(m: Minutes, L: Labels, loc = 'id-ID'): Block[] {
  const out: Block[] = [{ t: 'title', text: m.title.trim() || L.followUp }]
  const facts: [string, string][] = [
    [L.date, [dateText(m.date, loc), m.time.trim()].filter(Boolean).join(' · ')],
    [L.place, m.place.trim()],
    [L.chair, m.chair.trim()],
    [L.notetaker, m.notetaker.trim()],
  ]
  const shown = facts.filter((f) => f[1])
  if (shown.length) out.push({ t: 'facts', rows: shown })
  const people = lines(m.attendees)
  if (people.length) out.push({ t: 'h', text: `${L.attendees} (${people.length})` }, { t: 'list', items: people })
  const agenda = lines(m.agenda)
  if (agenda.length) out.push({ t: 'h', text: L.agenda }, { t: 'list', items: agenda, numbered: true })
  if (m.discussion.trim()) out.push({ t: 'h', text: L.discussion }, { t: 'p', text: m.discussion.trim() })
  const decisions = lines(m.decisions)
  if (decisions.length) out.push({ t: 'h', text: L.decisions }, { t: 'list', items: decisions, numbered: true })
  const acts = m.actions.filter((a) => a.task.trim())
  if (acts.length)
    out.push(
      { t: 'h', text: L.actions },
      { t: 'table', head: ['No', L.task, L.pic, L.due], widths: [0.07, 0.5, 0.25, 0.18], rows: acts.map((a, i) => [String(i + 1), a.task.trim(), a.pic.trim() || '–', dateText(a.due, loc) || '–']) },
    )
  return out
}

/** The follow-up list as a WhatsApp message (*bold* headings, one line per item). */
export function actionsWa(m: Minutes, L: Labels, loc = 'id-ID'): string {
  const acts = m.actions.filter((a) => a.task.trim())
  if (!acts.length) return ''
  const head = [`*${m.title.trim() || L.followUp}*`, [dateText(m.date, loc), m.place.trim()].filter(Boolean).join(' · ')].filter(Boolean)
  const body = acts.map((a, i) => {
    const meta = [a.pic.trim() && `PIC: ${a.pic.trim()}`, dateText(a.due, loc) && `${L.due}: ${dateText(a.due, loc)}`].filter(Boolean).join(' · ')
    return `${i + 1}. ${a.task.trim()}${meta ? `\n    ${meta}` : ''}`
  })
  return [...head, '', `*${L.followUp}*`, ...body].join('\n')
}
