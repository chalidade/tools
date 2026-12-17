import { isNativeApp } from '@/lib/native'
import { isPlayApp } from '@/lib/platform'
import { getRoute } from '@/lib/route'

/*
 * Asking for support without being in the way.
 *
 * The site counts, on this device only, how often a visitor has taken a
 * result away (a save or a copy: `tools:saved`) and in how many tools. The
 * coffee card (SupportToast) waits until toowl has already helped a few
 * times, then asks at most once a session and less often each time it is
 * waved off (7, then 14, then 30 days). Someone who says they gave is not
 * asked again for months. Nothing here leaves the browser.
 *
 * The store apps never ask: App Store and Play rules allow only their own
 * billing there. Neither does an embed, which belongs to someone else's site.
 */

export const TRAKTEER_URL = 'https://trakteer.id/chalidade/tip'

/**
 * A static QRIS image in public/ (e.g. 'qris.png'), any amount, scanned by
 * any bank or e-wallet app. Empty: the QRIS block stays hidden.
 */
export const QRIS_IMAGE = ''

/** Results taken away before the first ask. */
const FIRST_ASK = 3
/** Days to wait after the 1st, 2nd and every later ask that was waved off. */
const WAIT_DAYS = [7, 14, 30]
/** Days of quiet after someone says they gave. */
const THANKED_DAYS = 120
const DAY = 86_400_000

const USAGE = 'tools:usage'
const STATE = 'tools:support'
const SESSION = 'tools:support-seen'

export interface Usage {
  /** Results taken away. */
  n: number
  /** Tools they came from (slugs). */
  tools: string[]
}

interface State {
  /** When the card was last shown (ms), 0 = never. */
  last: number
  /** How many times it has been shown. */
  asks: number
  /** When they said they gave (ms), 0 = never. */
  gave: number
}

function read<T>(key: string, fallback: T): T {
  try {
    return { ...fallback, ...(JSON.parse(localStorage.getItem(key) ?? 'null')) }
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage blocked: the count starts over, which only means fewer asks.
  }
}

export const canAskSupport = () => !isNativeApp() && !isPlayApp() && !getRoute().embed

export const usage = (): Usage => read<Usage>(USAGE, { n: 0, tools: [] })

/** One more result taken away, from `slug` if it is a tool page. */
export function recordUse(slug: string | undefined): Usage {
  const u = usage()
  u.n += 1
  if (slug && !u.tools.includes(slug)) u.tools = [...u.tools, slug].slice(-300)
  write(USAGE, u)
  return u
}

const state = () => read<State>(STATE, { last: 0, asks: 0, gave: 0 })

/** Is now a good moment for the coffee card? */
export function shouldAsk(u: Usage, now = Date.now()): boolean {
  if (!canAskSupport() || u.n < FIRST_ASK) return false
  try {
    if (sessionStorage.getItem(SESSION)) return false
  } catch {
    // No session storage: the waits below still keep it rare.
  }
  const s = state()
  if (s.gave && now - s.gave < THANKED_DAYS * DAY) return false
  if (!s.last) return true
  const wait = WAIT_DAYS[Math.min(s.asks - 1, WAIT_DAYS.length - 1)] ?? WAIT_DAYS[0]
  return now - s.last >= wait * DAY
}

export function markAsked(now = Date.now()) {
  const s = state()
  write(STATE, { ...s, last: now, asks: s.asks + 1 })
  try {
    sessionStorage.setItem(SESSION, '1')
  } catch {
    // See shouldAsk.
  }
}

export function markGave(now = Date.now()) {
  write(STATE, { ...state(), gave: now })
}
