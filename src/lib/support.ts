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
 * Donations through BorderPay (QRIS, e-wallets, virtual accounts), by the
 * covatom-pay Worker of chalidade/covatom-play (`/v1/donate/create`, site
 * `toowl` in its pay/donations.json). The Worker holds the BorderPay key;
 * this page only sends the amount and the path to come back to. Empty: the
 * sheet offers Trakteer alone.
 */
export const DONATE_API = 'https://covatom-pay.chalidade.workers.dev'
export const DONATE_SITE = 'toowl'
/** Rupiah. Keep MIN/MAX within the Worker's donations.json bounds. */
export const DONATE_AMOUNTS = [10_000, 25_000, 50_000, 100_000]
export const DONATE_MIN = 5_000
export const DONATE_MAX = 2_000_000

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

/** Starts a BorderPay donation and sends the browser to its payment page. Throws with a message to show. */
export async function startDonation(amount: number): Promise<void> {
  const here = new URL(location.href)
  here.searchParams.delete('bp')
  const res = await fetch(`${DONATE_API}/v1/donate/create`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ site: DONATE_SITE, amount, path: here.pathname + here.search }),
  })
  const data = (await res.json().catch(() => null)) as { payUrl?: string; error?: string } | null
  if (!res.ok || !data?.payUrl || !data.payUrl.startsWith('https://')) throw new Error(data?.error ?? String(res.status))
  location.assign(data.payUrl)
}

export type DonationStatus = 'paid' | 'pending' | 'expired' | 'failed' | 'unknown'

/** BorderPay's verdict on a donation, as the Worker checked it. */
export async function donationStatus(ref: string): Promise<DonationStatus> {
  try {
    const res = await fetch(`${DONATE_API}/v1/borderpay/status?ref=${encodeURIComponent(ref)}`)
    const data = (await res.json().catch(() => null)) as { status?: string } | null
    const s = data?.status
    return s === 'paid' || s === 'pending' || s === 'expired' || s === 'failed' ? s : 'unknown'
  } catch {
    return 'unknown'
  }
}

/** The `bp=<reference>` BorderPay put on the address when the donor came back, taken off the address. */
export function takeDonationReturn(): string | null {
  const url = new URL(location.href)
  const ref = url.searchParams.get('bp')
  if (!ref || !/^[0-9a-f-]{36}$/i.test(ref)) return null
  url.searchParams.delete('bp')
  history.replaceState(history.state, '', url.pathname + url.search + url.hash)
  return ref
}

/** Has this visitor said they gave, recently enough to thank rather than ask? */
export function gaveRecently(now = Date.now()): boolean {
  const s = state()
  return !!s.gave && now - s.gave < THANKED_DAYS * DAY
}
