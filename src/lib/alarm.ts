// Shared bits for the time tools (Jam & Alarm, Stopwatch & Timer, Pomodoro,
// To-Do reminders): sounds made with Web Audio, notifications, keeping the
// screen on, and a clock-driven ticker. Times are always measured against
// Date.now()/performance.now(), never by counting intervals, because a
// background tab's timers are throttled.

import { useEffect, useState } from 'react'
import { tr } from '@/lib/i18n'

export type Tone = 'beep' | 'chime' | 'digital' | 'bell'

export const TONES: { id: Tone; name: [string, string] }[] = [
  { id: 'beep', name: ['Bip', 'Beep'] },
  { id: 'chime', name: ['Lonceng kecil', 'Chime'] },
  { id: 'digital', name: ['Jam digital', 'Digital'] },
  { id: 'bell', name: ['Bel', 'Bell'] },
]

let shared: AudioContext | null = null
function ctx() {
  shared ??= new AudioContext()
  if (shared.state === 'suspended') void shared.resume()
  return shared
}

/** Call from a tap so later sounds are allowed to play (autoplay rules). */
export function unlockAudio() {
  try {
    ctx()
  } catch {
    /* no audio */
  }
}

function note(c: AudioContext, at: number, freq: number, dur: number, type: OscillatorType, vol: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(vol, at + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(c.destination)
  o.start(at)
  o.stop(at + dur + 0.02)
}

/** One round of a tone; about one second long. */
export function playTone(tone: Tone, volume = 0.5) {
  let c: AudioContext
  try {
    c = ctx()
  } catch {
    return
  }
  const t = c.currentTime + 0.02
  const v = 0.4 * volume
  if (tone === 'beep') for (let i = 0; i < 3; i++) note(c, t + i * 0.25, 880, 0.15, 'square', v * 0.5)
  if (tone === 'digital') for (let i = 0; i < 4; i++) note(c, t + i * 0.12 + (i > 1 ? 0.25 : 0), 2000, 0.08, 'square', v * 0.4)
  if (tone === 'chime') [659, 784, 1047].forEach((f, i) => note(c, t + i * 0.18, f, 0.9, 'sine', v))
  if (tone === 'bell') [523, 1047, 1568].forEach((f) => note(c, t, f, 1.4, 'triangle', v * 0.6))
}

/** Repeats a tone until the returned function is called (or `maxMs` passes). */
export function ringUntilStopped(tone: Tone, volume = 0.6, maxMs = 120_000) {
  playTone(tone, volume)
  const id = window.setInterval(() => playTone(tone, volume), 1500)
  const limit = window.setTimeout(() => clearInterval(id), maxMs)
  navigator.vibrate?.([400, 200, 400, 200, 400])
  return () => {
    clearInterval(id)
    clearTimeout(limit)
    navigator.vibrate?.(0)
  }
}

export const canNotify = () => typeof Notification !== 'undefined'

export async function askNotify() {
  if (!canNotify()) return 'denied' as NotificationPermission
  if (Notification.permission === 'default') return Notification.requestPermission()
  return Notification.permission
}

/** Shows a notification when allowed and the page is not in front. */
export function notify(title: string, body = '') {
  if (!canNotify() || Notification.permission !== 'granted') return
  try {
    // No icon in a packaged tool on someone else's site: BASE_URL is then this site's full address.
    const base = import.meta.env.BASE_URL
    const n = new Notification(title, { body, icon: base.startsWith('http') ? undefined : `${base}icon-192.png`, tag: 'toowl-alarm' })
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {
    /* Android Chrome wants a service worker notification; the sound still plays */
  }
}

/** Keeps the screen on while `active`, taking the lock again when the tab comes back. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let alive = true
    const take = async () => {
      try {
        if (document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen')
        if (!alive) void lock?.release()
      } catch {
        /* denied (battery saver); the screen may dim */
      }
    }
    void take()
    const onVis = () => void take()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVis)
      void lock?.release().catch(() => {})
    }
  }, [active])
}

/** Re-renders every `ms` (aligned to the clock) while `active`; returns Date.now(). */
export function useNow(ms = 1000, active = true) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    let id = 0
    const tick = () => {
      const n = Date.now()
      setNow(n)
      id = window.setTimeout(tick, ms - (n % ms) + 5)
    }
    tick()
    return () => clearTimeout(id)
  }, [ms, active])
  return now
}

/** 1:05:09 / 05:09, with optional hundredths. */
export function fmtDuration(ms: number, hundredths = false) {
  const neg = ms < 0
  ms = Math.abs(ms)
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor(ms / 60_000) % 60
  const s = Math.floor(ms / 1000) % 60
  const p = (n: number) => String(n).padStart(2, '0')
  let out = h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`
  if (hundredths) out += `.${p(Math.floor(ms / 10) % 100)}`
  return (neg ? '−' : '') + out
}

export const backgroundNote = () =>
  tr(
    'Bunyi dan notifikasi hanya jalan selama halaman ini terbuka. Kalau tab ditutup atau HP tidur lama, browser bisa menghentikannya, jadi untuk alarm penting tetap pakai jam alarm HP.',
    'Sounds and notifications only work while this page is open. If the tab is closed or the phone sleeps for long, the browser may stop them, so use your phone’s alarm for anything important.',
  )
