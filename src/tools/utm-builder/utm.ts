// Adds utm_* parameters to a link (keeping its own query and #fragment) and
// reads them back out of a tagged link.

export const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'] as const
export type Key = (typeof KEYS)[number]
export type Params = Record<Key, string>

export const emptyParams = (): Params => ({ utm_source: '', utm_medium: '', utm_campaign: '', utm_term: '', utm_content: '', utm_id: '' })

export interface Style {
  lower: boolean
  /** What a space becomes. */
  space: '-' | '_' | '%20'
}

export function clean(v: string, s: Style) {
  let x = v.trim()
  if (s.lower) x = x.toLowerCase()
  if (s.space !== '%20') x = x.replace(/\s+/g, s.space)
  return x
}

/** null when the address is not a usable http(s) link. */
export function normalizeUrl(raw: string): URL | null {
  const v = raw.trim()
  if (!v) return null
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u : null
  } catch {
    return null
  }
}

export function build(raw: string, p: Params, s: Style): string | null {
  const u = normalizeUrl(raw)
  if (!u) return null
  for (const k of KEYS) {
    const v = clean(p[k], s)
    if (v) u.searchParams.set(k, v)
    else u.searchParams.delete(k)
  }
  // URLSearchParams writes spaces as "+"; "%20" reads the same everywhere.
  return u.toString().replace(/\+/g, '%20')
}

/** Splits a tagged link into its base address and utm values. */
export function parse(raw: string): { base: string; params: Params } | null {
  const u = normalizeUrl(raw)
  if (!u) return null
  const params = emptyParams()
  for (const k of KEYS) {
    params[k] = u.searchParams.get(k) ?? ''
    u.searchParams.delete(k)
  }
  return { base: u.toString(), params }
}
