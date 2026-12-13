// Countdown maths and the share-link format. Pure, no DOM.

import { holidaysIn } from '../hijriah/hijri'

export interface CountEvent {
  id: string
  name: string
  /** Local date-time, `YYYY-MM-DDTHH:mm`. */
  at: string
}

export interface Remaining {
  past: boolean
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Total milliseconds, absolute. */
  ms: number
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Parses `YYYY-MM-DDTHH:mm` as a local time; null if malformed or impossible (e.g. 31 Feb). */
export function parseAt(at: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(at)
  if (!m) return null
  const [y, mo, d, h, mi] = m.slice(1).map(Number)
  const date = new Date(y, mo - 1, d, h, mi, 0, 0)
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d || h > 23 || mi > 59) return null
  return date
}

export function formatAt(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function remaining(target: Date, now: Date): Remaining {
  const diff = target.getTime() - now.getTime()
  const ms = Math.abs(diff)
  const total = Math.floor(ms / 1000)
  return {
    past: diff < 0,
    ms,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

/** Next 1 January 00:00 after `now`. */
export function nextNewYear(now: Date): Date {
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0)
}

/** Next anniversary (month 1–12, day) of a birthday-like date, today counts until its end. */
export function nextYearly(month: number, day: number, now: Date): Date {
  let d = new Date(now.getFullYear(), month - 1, day, 0, 0, 0, 0)
  if (d.getTime() + 86400000 <= now.getTime()) d = new Date(now.getFullYear() + 1, month - 1, day, 0, 0, 0, 0)
  return d
}

/** The next occurrence of an Islamic holiday (by Hijri month/day) at 00:00 local. */
export function nextIslamic(month: number, day: number, now: Date): Date | null {
  for (let y = now.getFullYear(); y <= now.getFullYear() + 2; y++) {
    for (const h of holidaysIn(y)) {
      if (h.hijri.month !== month || h.hijri.day !== day) continue
      const d = new Date(h.date.getUTCFullYear(), h.date.getUTCMonth(), h.date.getUTCDate(), 0, 0, 0, 0)
      if (d.getTime() >= now.getTime()) return d
    }
  }
  return null
}

/** Event data lives in the address: `?n=<name>&at=<YYYY-MM-DDTHH:mm>`. */
export function shareQuery(e: Pick<CountEvent, 'name' | 'at'>): string {
  return new URLSearchParams({ n: e.name, at: e.at }).toString()
}

export function readShared(q: URLSearchParams): { name: string; at: string } | null {
  const at = q.get('at')
  if (!at || !parseAt(at)) return null
  return { name: (q.get('n') ?? '').slice(0, 80), at }
}
