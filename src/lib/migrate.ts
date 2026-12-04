// Moving visitors' saved data from the old address (toowl.my.id) to this one.
//
// Browsers keep localStorage and IndexedDB per site, so nothing a visitor
// saved on toowl.my.id (notes, ledgers, settings, license keys, the vault…)
// is visible here on its own. The old site is now a set of forwarding pages
// (scripts/legacy.mjs). On the first visit there, a page reads the old
// localStorage and forwards to the same page here with it in the fragment:
//
//   https://lab.covatom.com/<page>#toowl-migrate=<base64url JSON>
//
// The fragment never reaches a server. takeMigration() reads it before the
// first render, copies every key this browser does not already have, and
// removes it from the address.
//
// The vault (brankas) lives in IndexedDB and can hold whole files, too big
// for an address (and so, rarely, can localStorage). When the old page could
// not send everything it says so (`more: true`); MigrateBar then offers to
// bring the rest over: a click opens toowl.my.id/migrate/ in a small window
// (a click, so no popup blocker), which reads localStorage and the vault and
// posts them back to this page with postMessage, addressed to this origin
// only.

import { OLD_SITE } from '@/lib/seo'

const PARAM = 'toowl-migrate='
const PENDING = 'tools:migrate-more'
export const OLD_ORIGIN = new URL(OLD_SITE).origin

interface Payload {
  v: 1
  ls?: Record<string, string>
  more?: boolean
}

function decode(s: string): Payload | null {
  try {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Payload
    return data && data.v === 1 ? data : null
  } catch {
    return null
  }
}

/** Merges localStorage from the old site: keys already set here win. */
export function mergeStorage(ls: Record<string, string>) {
  for (const [key, value] of Object.entries(ls)) {
    if (typeof value !== 'string') continue
    try {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value)
    } catch {
      // Storage full or blocked: keep going with the rest.
    }
  }
}

/** Runs once, before the first render. */
export function takeMigration() {
  const i = location.hash.indexOf(PARAM)
  if (i < 0) return
  const data = decode(location.hash.slice(i + PARAM.length))
  history.replaceState(null, '', location.pathname + location.search)
  if (!data) return
  if (data.ls) mergeStorage(data.ls)
  if (data.more) {
    try {
      localStorage.setItem(PENDING, '1')
    } catch {
      // No storage, no vault to restore into either.
    }
  }
}

export function migrationPending() {
  try {
    return localStorage.getItem(PENDING) === '1'
  } catch {
    return false
  }
}

export function clearMigrationPending() {
  try {
    localStorage.removeItem(PENDING)
  } catch {
    // Nothing to clear.
  }
}

interface RestMessage {
  type: 'toowl-migrate'
  ls?: Record<string, string>
  meta?: unknown
  files?: unknown[]
}

/**
 * Opens the old site's migrate page, merges its localStorage and resolves
 * with how many vault files came over (0 when the old site had no vault, or
 * the vault here was not empty: an existing vault is never overwritten).
 */
export function importRest(): Promise<number> {
  return new Promise((resolve, reject) => {
    const win = window.open(`${OLD_SITE}migrate/`, 'toowl-migrate', 'popup,width=460,height=420')
    if (!win) return reject(new Error('popup blocked'))
    const timer = setInterval(() => {
      if (win.closed) {
        cleanup()
        reject(new Error('closed'))
      }
    }, 800)
    const cleanup = () => {
      clearInterval(timer)
      removeEventListener('message', onMessage)
    }
    const onMessage = async (e: MessageEvent) => {
      if (e.origin !== OLD_ORIGIN || (e.data as RestMessage)?.type !== 'toowl-migrate') return
      cleanup()
      const { ls, meta, files = [] } = e.data as RestMessage
      if (ls) mergeStorage(ls)
      try {
        const db = await import('@/tools/brankas/db')
        if (!meta || (await db.getMeta())) {
          win.postMessage({ type: 'toowl-migrate-done', count: 0 }, OLD_ORIGIN)
          return resolve(0)
        }
        await db.replaceAll(meta as never, files as never[])
        win.postMessage({ type: 'toowl-migrate-done', count: files.length }, OLD_ORIGIN)
        resolve(files.length)
      } catch (err) {
        reject(err)
      }
    }
    addEventListener('message', onMessage)
  })
}
