// Personal events on the interactive calendar: one synced record per event
// (collection 'kalender'), plus .ics export/import so they can move to and
// from Google Calendar, Outlook or the phone's own calendar.

export interface CalEvent {
  id: string
  /** YYYY-MM-DD */
  date: string
  /** HH:MM, or '' for all day. */
  time: string
  title: string
  note: string
  /** Repeats every year on the same date (birthdays, anniversaries). */
  yearly: boolean
}

export const COL = 'kalender'

export const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).replace(/-/g, '').slice(0, 16)

/** Events that fall on a date, yearly ones included, sorted by time. */
export function eventsOn(all: CalEvent[], iso: string) {
  return all
    .filter((e) => e.date === iso || (e.yearly && e.date.slice(5) === iso.slice(5) && e.date <= iso))
    .sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00') || a.title.localeCompare(b.title))
}

/** ISO 8601 week number of a date (weeks start on Monday, week 1 holds the first Thursday). */
export function isoWeek(y: number, m: number, d: number) {
  const date = new Date(Date.UTC(y, m - 1, d))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1)
  return Math.ceil(((date.getTime() - yearStart) / 86400000 + 1) / 7)
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const unesc = (s: string) => s.replace(/\\n/gi, '\n').replace(/\\([\;,])/g, '$1')

/** Lines longer than 75 octets are folded, as RFC 5545 asks. */
function fold(line: string) {
  const out: string[] = []
  let rest = line
  while (new TextEncoder().encode(rest).length > 75) {
    let n = 74
    while (new TextEncoder().encode(rest.slice(0, n)).length > 74) n--
    out.push(rest.slice(0, n))
    rest = ' ' + rest.slice(n)
  }
  out.push(rest)
  return out.join('\r\n')
}

function stamp(d = new Date()) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
}

export function toIcs(events: CalEvent[]) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//toowl//Kalender//ID', 'CALSCALE:GREGORIAN']
  for (const e of events) {
    const d = e.date.replace(/-/g, '')
    lines.push('BEGIN:VEVENT', `UID:${e.id}@toowl`, `DTSTAMP:${stamp()}`)
    if (e.time) {
      const t = e.time.replace(':', '') + '00'
      lines.push(`DTSTART:${d}T${t}`)
      const end = new Date(Date.UTC(+e.date.slice(0, 4), +e.date.slice(5, 7) - 1, +e.date.slice(8), +e.time.slice(0, 2) + 1, +e.time.slice(3)))
      lines.push(`DTEND:${end.toISOString().slice(0, 19).replace(/[-:]/g, '')}`)
    } else {
      const next = new Date(Date.UTC(+e.date.slice(0, 4), +e.date.slice(5, 7) - 1, +e.date.slice(8) + 1))
      lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`)
    }
    lines.push(`SUMMARY:${esc(e.title)}`)
    if (e.note) lines.push(`DESCRIPTION:${esc(e.note)}`)
    if (e.yearly) lines.push('RRULE:FREQ=YEARLY')
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}

/**
 * Reads the VEVENTs of an .ics file. Times are taken as written (local),
 * except UTC ones (…Z), which are turned into this device's local time.
 */
export function fromIcs(text: string): CalEvent[] {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)
  const out: CalEvent[] = []
  let cur: Record<string, string> | null = null
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') cur = {}
    else if (line === 'END:VEVENT' && cur) {
      const start = cur.DTSTART
      const m = start && /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/.exec(start)
      if (m) {
        let date = `${m[1]}-${m[2]}-${m[3]}`
        let time = m[4] ? `${m[4]}:${m[5]}` : ''
        if (m[7]) {
          const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]))
          const p = (n: number) => String(n).padStart(2, '0')
          date = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
          time = `${p(d.getHours())}:${p(d.getMinutes())}`
        }
        out.push({
          id: newId(),
          date,
          time,
          title: unesc(cur.SUMMARY ?? '').slice(0, 200) || '(tanpa judul)',
          note: unesc(cur.DESCRIPTION ?? '').slice(0, 2000),
          yearly: /FREQ=YEARLY/.test(cur.RRULE ?? ''),
        })
      }
      cur = null
    } else if (cur) {
      const i = line.indexOf(':')
      if (i < 0) continue
      const key = line.slice(0, i).split(';')[0].toUpperCase()
      if (!(key in cur)) cur[key] = line.slice(i + 1)
    }
  }
  return out
}
