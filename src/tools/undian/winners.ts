// Giveaway draws from pasted comments: who commented, filtered by the rules,
// then winners and backups drawn without bias, with a proof file.

import { randomInt } from './draw'

export interface Entry {
  user: string
  comment: string
  mentions: number
}

/**
 * One comment per line: "@user comment", "user: comment", or just "user".
 * Lines that don't start with a username are skipped.
 */
export function parseComments(text: string): Entry[] {
  const out: Entry[] = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    const m = /^@?([A-Za-z0-9._]{2,30})(?::|\s|$)\s*(.*)$/.exec(line)
    if (!m) continue
    const comment = m[2] ?? ''
    out.push({ user: m[1].toLowerCase(), comment, mentions: (comment.match(/@[A-Za-z0-9._]{2,30}/g) ?? []).length })
  }
  return out
}

export interface Rules {
  keyword: string
  minMentions: number
  exclude: string[]
  /** One chance per account, however many comments. */
  unique: boolean
}

export function applyRules(entries: Entry[], r: Rules): Entry[] {
  const ex = new Set(r.exclude.map((x) => x.replace(/^@/, '').toLowerCase()).filter(Boolean))
  const kw = r.keyword.trim().toLowerCase()
  const ok = entries.filter((e) => !ex.has(e.user) && (!kw || e.comment.toLowerCase().includes(kw)) && e.mentions >= r.minMentions)
  if (!r.unique) return ok
  const seen = new Set<string>()
  return ok.filter((e) => (seen.has(e.user) ? false : (seen.add(e.user), true)))
}

/** Draws `n` distinct accounts from the pool (Fisher–Yates on a copy, crypto randomness). */
export function drawDistinct(pool: string[], n: number): string[] {
  const a = [...new Set(pool)]
  const k = Math.min(n, a.length)
  for (let i = 0; i < k; i++) {
    const j = i + randomInt(a.length - i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, k)
}

export async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}
