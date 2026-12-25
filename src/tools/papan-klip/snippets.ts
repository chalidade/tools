// Saved text snippets with {{placeholders}}: pure logic.
import { locale } from '@/lib/i18n'

export const COL = 'papan-klip'

export type Snippet = {
  id: string
  label: string
  text: string
  group: string
  pinned: boolean
  uses: number
  updated: number
}

// randomUUID needs https; a packaged tool may sit on an http page.
export const newId = () => crypto.randomUUID?.().replace(/-/g, '').slice(0, 16) ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10)

const AUTO: Record<string, () => string> = {
  tanggal: () => new Date().toLocaleDateString(locale(), { dateStyle: 'long' }),
  date: () => new Date().toLocaleDateString(locale(), { dateStyle: 'long' }),
  jam: () => new Date().toLocaleTimeString(locale(), { timeStyle: 'short' }),
  time: () => new Date().toLocaleTimeString(locale(), { timeStyle: 'short' }),
  hari: () => new Date().toLocaleDateString(locale(), { weekday: 'long' }),
  day: () => new Date().toLocaleDateString(locale(), { weekday: 'long' }),
}

const RE = /\{\{\s*([^{}]+?)\s*\}\}/g

/** Placeholders the person must fill in (auto ones such as {{tanggal}} are left out), in order, unique. */
export function placeholders(text: string): string[] {
  const out: string[] = []
  for (const m of text.matchAll(RE)) {
    const k = m[1]
    if (!(k.toLowerCase() in AUTO) && !out.includes(k)) out.push(k)
  }
  return out
}

export function fill(text: string, values: Record<string, string>): string {
  return text.replace(RE, (whole, k: string) => {
    const auto = AUTO[k.toLowerCase()]
    if (auto) return auto()
    return k in values ? values[k] : whole
  })
}

/** Looks like a password, PIN, token or card number: those belong in a vault, not here. */
export function looksSecret(text: string): boolean {
  if (/\b(password|passwd|kata ?sandi|sandi|pin|otp|cvv|api[_ -]?key|secret|token)\b\s*[:=]/i.test(text)) return true
  if (/\b(?:\d[ -]?){13,19}\b/.test(text) && luhn(text.replace(/\D/g, ''))) return true
  // One long word mixing cases, digits and symbols, e.g. a generated password or key.
  return text.split(/\s+/).some((w) => w.length >= 12 && /[a-z]/.test(w) && /[A-Z]/.test(w) && /\d/.test(w) && !/^https?:/.test(w))
}

function luhn(digits: string) {
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

export function sortSnippets(list: Snippet[]) {
  return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.uses - a.uses || b.updated - a.updated)
}

export function matches(s: Snippet, q: string) {
  const query = q.trim().toLowerCase()
  if (!query) return true
  return query.split(/\s+/).every((w) => `${s.label} ${s.text} ${s.group}`.toLowerCase().includes(w))
}
