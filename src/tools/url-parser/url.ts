// Split a URL into editable parts and put it back together.
import { tr } from '@/lib/i18n'

export interface Parts {
  protocol: string // without ":"
  username: string
  password: string
  host: string // hostname
  port: string
  path: string
  query: [string, string][]
  hash: string // without "#"
}

export function parseUrl(s: string): Parts {
  let u: URL
  try {
    u = new URL(s.trim())
  } catch {
    throw new Error(tr('URL tidak valid (awali dengan https:// dsb.).', 'Invalid URL (start with https:// etc.).'))
  }
  const query: [string, string][] = []
  // Raw split keeps "+" and order exactly as typed; values are decoded for editing.
  const raw = u.search.replace(/^\?/, '')
  if (raw) {
    for (const pair of raw.split('&')) {
      if (!pair) continue
      const i = pair.indexOf('=')
      query.push([dec(i < 0 ? pair : pair.slice(0, i)), i < 0 ? '' : dec(pair.slice(i + 1))])
    }
  }
  return {
    protocol: u.protocol.replace(/:$/, ''),
    username: dec(u.username),
    password: dec(u.password),
    host: u.hostname,
    port: u.port,
    path: u.pathname,
    query,
    hash: u.hash.replace(/^#/, ''),
  }
}

const dec = (s: string) => {
  try {
    return decodeURIComponent(s.replace(/\+/g, ' '))
  } catch {
    return s
  }
}

export function buildUrl(p: Parts): string {
  const auth = p.username ? `${encodeURIComponent(p.username)}${p.password ? ':' + encodeURIComponent(p.password) : ''}@` : ''
  const host = p.host.includes(':') && !p.host.startsWith('[') ? `[${p.host}]` : p.host
  const path = p.path ? (p.path.startsWith('/') ? p.path : '/' + p.path) : ''
  const qs = p.query.filter(([k, v]) => k || v).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')
  return `${p.protocol}://${auth}${host}${p.port ? ':' + p.port : ''}${path}${qs ? '?' + qs : ''}${p.hash ? '#' + p.hash : ''}`
}
