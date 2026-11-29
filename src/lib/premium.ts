import { useSyncExternalStore } from 'react'
import { isIosApp } from '@/lib/native'

/*
 * Freemium: one gate for every store. Today only the iOS app can sell
 * (StoreKit 2 through the local `ToowlStore` plugin in native/store); the
 * website stays free and never shows a price. The Play Store app (TWA) can
 * plug Google Play Billing in here as another backend (Digital Goods API +
 * Payment Request), so tools only ever ask usePremium().
 *
 * What is premium: tools marked `pro: true` in the registry. Where a store
 * sells (the iOS app), `ProGate` (src/components/tool/ProGate.tsx) gives a
 * free user FREE_PRO_SAVES saves a day from those tools, then the paywall
 * (src/components/Paywall.tsx: buyPremium / restorePremium; App Store review
 * requires a visible "Restore Purchases" wherever something is sold).
 *
 * Product IDs are created in App Store Connect (and Play Console) with these
 * exact names — see docs/IOS.md.
 */

/** Unlocks premium. A non-consumable ("buy once") in App Store Connect. */
export const PRO = 'toowl.pro'

export type Store = 'app-store' | null

export interface Product {
  id: string
  title: string
  description: string
  /** Localized, e.g. "Rp 49.000". */
  price: string
}

export type PurchaseResult = 'purchased' | 'pending' | 'cancelled'

interface StorePlugin {
  products(o: { ids: string[] }): Promise<{ products: Product[] }>
  purchase(o: { id: string }): Promise<{ status: PurchaseResult; productIds: string[] }>
  entitlements(): Promise<{ productIds: string[] }>
  restore(): Promise<{ productIds: string[] }>
  addListener(event: 'entitlements', f: (e: { productIds: string[] }) => void): Promise<unknown>
}

/** Which store sells here, or null where nothing is for sale (the website). */
export const store = (): Store => (isIosApp() ? 'app-store' : null)

// Owned products, remembered so the UI is right on the first frame; the store
// is asked again at start-up and is the truth (refunds remove items).
const KEY = 'tools:owned'
let owned: string[] = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]
  } catch {
    return []
  }
})()
const listeners = new Set<() => void>()

function setOwned(ids: string[]) {
  owned = [...new Set(ids)].sort()
  try {
    localStorage.setItem(KEY, JSON.stringify(owned))
  } catch {
    // Storage blocked: fine, the store is asked again next launch.
  }
  listeners.forEach((f) => f())
}

// Boxed: a Capacitor plugin is a Proxy that answers every property, `then`
// included, so resolving a promise with it directly would call ToowlStore.then().
let plugin: Promise<{ p: StorePlugin }> | null = null
function iosStore() {
  plugin ??= import('@capacitor/core').then(({ registerPlugin }) => {
    const p = registerPlugin<StorePlugin>('ToowlStore')
    void p.addListener('entitlements', ({ productIds }) => setOwned(productIds)).catch(() => {})
    return { p }
  })
  return plugin
}

/** Call once at start-up: refreshes what this person owns. Does nothing on the website. */
export async function syncPremium() {
  if (store() !== 'app-store') return
  const { productIds } = await (await iosStore()).p.entitlements()
  setOwned(productIds)
}

export const hasPremium = () => store() !== null && owned.includes(PRO)

/** Re-renders when ownership changes. Always false on the website. */
export const usePremium = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    hasPremium,
    hasPremium,
  )

/** Name, description and localized price from the store, or null where nothing is sold. */
export async function premiumProduct(): Promise<Product | null> {
  if (store() !== 'app-store') return null
  const { products } = await (await iosStore()).p.products({ ids: [PRO] })
  return products[0] ?? null
}

/** Opens the store's purchase sheet. 'pending' = waiting on Ask to Buy or a payment step. */
export async function buyPremium(): Promise<PurchaseResult> {
  if (store() !== 'app-store') throw new Error('No store here')
  const { status, productIds } = await (await iosStore()).p.purchase({ id: PRO })
  setOwned(productIds)
  return status
}

/** "Restore Purchases": asks the store again (e.g. a new phone). Resolves true if premium is owned. */
export async function restorePremium(): Promise<boolean> {
  if (store() !== 'app-store') return false
  const { productIds } = await (await iosStore()).p.restore()
  setOwned(productIds)
  return hasPremium()
}

// ---------------------------------------------------------------- free tries

/** Saves (downloads or copies) a free user gets from all Pro tools together, each day. */
export const FREE_PRO_SAVES = 1

const TRIAL_KEY = 'tools:pro-trial'
const today = () => new Date().toLocaleDateString('sv') // YYYY-MM-DD, local
let trial: { day: string; used: number } = (() => {
  try {
    return (JSON.parse(localStorage.getItem(TRIAL_KEY) ?? 'null') as typeof trial | null) ?? { day: '', used: 0 }
  } catch {
    return { day: '', used: 0 }
  }
})()

const savesLeft = () => Math.max(0, FREE_PRO_SAVES - (trial.day === today() ? trial.used : 0))

/** A free user saved something from a Pro tool: one of today's tries is used. */
export function countProSave() {
  if (hasPremium()) return
  trial = { day: today(), used: (trial.day === today() ? trial.used : 0) + 1 }
  try {
    localStorage.setItem(TRIAL_KEY, JSON.stringify(trial))
  } catch {
    // Storage blocked: the count lasts this session only.
  }
  listeners.forEach((f) => f())
}

/** Free saves from Pro tools left today. Re-renders when one is used. */
export const useProSavesLeft = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    savesLeft,
    savesLeft,
  )
