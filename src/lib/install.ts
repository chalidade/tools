import { useSyncExternalStore } from 'react'
import { isNativeApp } from '@/lib/native'

/*
 * "Install as an app". Chrome/Edge/Samsung Internet fire beforeinstallprompt,
 * which we keep and replay when the visitor taps the button. iPhone/iPad
 * Safari have no such event: installing is "Share → Add to Home Screen", so
 * there we only explain how. Nothing shows once the site runs as the app.
 */

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
/** The manifest the page pointed at when `deferred` arrived: the prompt installs that app. */
let deferredFor = ''
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const isStandalone = () =>
  isNativeApp() ||
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

export const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Call once at start-up, before React renders: the event can fire early. */
export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPromptEvent
    deferredFor = manifestLink()?.href ?? ''
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    emit()
  })
}

/** Chromium fires beforeinstallprompt; where it exists, a manifest swapped in later can still be installed. */
export const canPrompt = () => 'onbeforeinstallprompt' in window

/** 'prompt' = we can show the browser's install dialog; 'ios' = explain the Share menu; null = nothing to offer. */
export function useInstall(): 'prompt' | 'ios' | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => (isStandalone() ? null : deferred ? 'prompt' : isIos() ? 'ios' : null),
  )
}

export async function promptInstall() {
  if (!deferred) return
  await deferred.prompt()
  await deferred.userChoice.catch(() => null)
  deferred = null
  emit()
}

/*
 * One tool as its own app. The build writes a manifest next to every tool page
 * (scripts/seo.mjs): the tool's name and icon, start_url on that tool, and its
 * own `id`, so it installs beside the whole of toowl instead of replacing it.
 * The page normally points at the site's manifest; choosing "only this tool"
 * points it at the tool's, and Chromium then offers that app. If it does not
 * (no new beforeinstallprompt), the page is reloaded with ?app=1, where the
 * script in index.html has the tool's manifest in place from the start.
 */

export interface InstallTarget {
  slug: string
  /** Tool page URL (ends with "/"), as pageUrl() gives it. */
  page: string
  title: string
}

/** What to tell the visitor after a choice: nothing, the iOS steps, tap once more, or use the browser's menu. */
export type InstallHint = null | { kind: 'ios' | 'ready' | 'manual'; title: string }

let hint: InstallHint = null
export function useInstallHint(): InstallHint {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => hint,
  )
}
export function clearInstallHint() {
  hint = null
  emit()
}
/** After the ?app=1 reload the tool's app is ready to install: one tap away. */
export function offerToolApp(target: InstallTarget) {
  if (!isToolApp() || isStandalone() || hint) return
  pointAt(target)
  hint = { kind: 'ready', title: target.title }
  emit()
}

const manifestLink = () => document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
const siteManifest = () => new URL('manifest.webmanifest', new URL(import.meta.env.BASE_URL, location.origin)).href
const toolManifest = (t: InstallTarget) => new URL('manifest.webmanifest', new URL(t.page, location.origin)).href
/** The tool's icon as the build drew it (scripts/seo.mjs), one per tool for both languages. */
const toolIcon = (t: InstallTarget) => new URL(`${t.slug}/app-icon-192.png`, new URL(import.meta.env.BASE_URL, location.origin)).href

const APP_FLAG = 'app'
/** The page was opened as one tool's app, or reloaded to install it (?app=1). */
export const isToolApp = () => new URLSearchParams(location.search).get(APP_FLAG) === '1'

/** Points the page (manifest, iOS home-screen title and icon) at one tool's app, or back at the site's. */
function pointAt(target: InstallTarget | null) {
  const link = manifestLink()
  const href = target ? toolManifest(target) : siteManifest()
  if (link && link.href !== href) link.href = href
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', target ? target.title : 'toowl')
  const icon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]')
  if (icon) icon.href = target ? toolIcon(target) : new URL('apple-touch-icon.png', new URL(import.meta.env.BASE_URL, location.origin)).href
  return href
}

/** Leaving a tool page: the page offers the whole site again. */
export function resetInstallTarget() {
  if (isToolApp()) return
  pointAt(null)
  if (hint) clearInstallHint()
}

function nextPrompt(ms: number) {
  return new Promise<boolean>((resolve) => {
    const done = (ok: boolean) => {
      window.removeEventListener('beforeinstallprompt', on)
      clearTimeout(timer)
      resolve(ok)
    }
    const on = () => queueMicrotask(() => done(true))
    const timer = window.setTimeout(() => done(false), ms)
    window.addEventListener('beforeinstallprompt', on)
  })
}

/**
 * Installs the whole site (`null`) or one tool. Call from a tap: the browser's
 * dialog needs the gesture, which is why a late answer ends in "tap once more".
 */
export async function install(target: InstallTarget | null) {
  const title = target?.title ?? 'toowl'
  if (isIos()) {
    pointAt(target)
    hint = { kind: 'ios', title }
    return emit()
  }
  const href = pointAt(target)
  if (!(deferred && deferredFor === href)) {
    deferred = null
    emit()
    const arrived = await nextPrompt(3500)
    if (!arrived || !deferred) {
      // One clean try with the manifest in place from the first byte, then the browser's own menu.
      if (target && !isToolApp() && canPrompt()) {
        location.assign(`${target.page}?${APP_FLAG}=1`)
        return
      }
      hint = { kind: 'manual', title }
      return emit()
    }
  }
  try {
    await promptInstall()
  } catch {
    // The gesture expired while the browser read the manifest.
    hint = { kind: 'ready', title }
    emit()
  }
}
