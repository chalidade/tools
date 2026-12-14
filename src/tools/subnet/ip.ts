// IPv4 CIDR and basic IPv6 maths on BigInt.
import { tr } from '@/lib/i18n'

export function parseV4(s: string): number {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s.trim())
  if (!m) throw new Error(tr('Alamat IPv4 harus a.b.c.d.', 'An IPv4 address looks like a.b.c.d.'))
  let n = 0
  for (let i = 1; i <= 4; i++) {
    const o = Number(m[i])
    if (o > 255) throw new Error(tr('Tiap bagian IPv4 maksimal 255.', 'Each IPv4 part is at most 255.'))
    n = n * 256 + o
  }
  return n
}

export const v4 = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')

/** Prefix length from a dotted mask ("255.255.255.0" → 24) or a wildcard ("0.0.0.255"). */
export function prefixFromMask(s: string): number {
  const n = parseV4(s)
  const ones = (m: number) => {
    let p = 0
    while (p < 32 && (m >>> (31 - p)) & 1) p++
    return p
  }
  let p = ones(n)
  if (n === (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0)) return p
  const inv = (~n) >>> 0
  p = ones(inv)
  if (inv === (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0)) return p
  throw new Error(tr('Netmask tidak valid (harus 1 berurutan lalu 0).', 'Invalid netmask (ones then zeros).'))
}

export interface V4Info {
  ip: number
  prefix: number
  mask: number
  wildcard: number
  network: number
  broadcast: number
  first: number
  last: number
  hosts: number
  cls: string
  scope: string
}

export function parseCidr4(text: string): { ip: number; prefix: number } {
  const [a, b] = text.trim().split(/[/\s]+/)
  const ip = parseV4(a)
  if (b === undefined || b === '') return { ip, prefix: 32 }
  if (/^\d{1,2}$/.test(b)) {
    const p = Number(b)
    if (p > 32) throw new Error(tr('Prefix IPv4 maksimal /32.', 'An IPv4 prefix is at most /32.'))
    return { ip, prefix: p }
  }
  return { ip, prefix: prefixFromMask(b) }
}

export function info4(ip: number, prefix: number): V4Info {
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const network = (ip & mask) >>> 0
  const wildcard = (~mask) >>> 0
  const broadcast = (network | wildcard) >>> 0
  const size = 2 ** (32 - prefix)
  const hosts = prefix >= 31 ? size : size - 2
  const first = prefix >= 31 ? network : network + 1
  const last = prefix >= 31 ? broadcast : broadcast - 1
  const o = ip >>> 24
  const cls = o < 128 ? 'A' : o < 192 ? 'B' : o < 224 ? 'C' : o < 240 ? 'D (multicast)' : 'E'
  return { ip, prefix, mask, wildcard, network, broadcast, first, last, hosts, cls, scope: scope4(ip) }
}

function scope4(ip: number): string {
  const [a, b] = [ip >>> 24, (ip >>> 16) & 255]
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return tr('Privat (RFC 1918)', 'Private (RFC 1918)')
  if (a === 127) return 'Loopback'
  if (a === 169 && b === 254) return 'Link-local'
  if (a === 100 && b >= 64 && b <= 127) return 'CGNAT (100.64/10)'
  if (a >= 224 && a <= 239) return 'Multicast'
  if (a === 0) return tr('Alamat ini (0.0.0.0/8)', 'This network (0.0.0.0/8)')
  if (a >= 240) return tr('Dicadangkan', 'Reserved')
  return tr('Publik', 'Public')
}

/** Split a network into equal subnets of a longer prefix; capped to `limit` rows. */
export function split4(network: number, prefix: number, newPrefix: number, limit = 256): { rows: V4Info[]; total: number } {
  const total = 2 ** (newPrefix - prefix)
  const step = 2 ** (32 - newPrefix)
  const rows: V4Info[] = []
  for (let i = 0; i < Math.min(total, limit); i++) rows.push(info4(network + i * step, newPrefix))
  return { rows, total }
}

// ---------- IPv6 ----------

export function parseV6(text: string): bigint {
  let s = text.trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, '')
  if (!s || /[^0-9a-f:.]/.test(s)) throw new Error(tr('Alamat IPv6 tidak valid.', 'Invalid IPv6 address.'))
  // trailing IPv4 (::ffff:1.2.3.4)
  const dot = s.lastIndexOf('.')
  if (dot >= 0) {
    const cut = s.lastIndexOf(':')
    const n = parseV4(s.slice(cut + 1))
    s = s.slice(0, cut + 1) + ((n >>> 16).toString(16) + ':' + (n & 0xffff).toString(16))
  }
  const halves = s.split('::')
  if (halves.length > 2) throw new Error(tr('Hanya satu "::" yang boleh.', 'Only one "::" is allowed.'))
  const head = halves[0] ? halves[0].split(':') : []
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : []
  let groups: string[]
  if (halves.length === 2) {
    const fill = 8 - head.length - tail.length
    if (fill < 1) throw new Error(tr('Terlalu banyak kelompok.', 'Too many groups.'))
    groups = [...head, ...Array<string>(fill).fill('0'), ...tail]
  } else groups = head
  if (groups.length !== 8) throw new Error(tr('IPv6 harus 8 kelompok.', 'IPv6 needs 8 groups.'))
  let n = 0n
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) throw new Error(tr('Kelompok IPv6 harus 1–4 digit hex.', 'IPv6 groups are 1–4 hex digits.'))
    n = (n << 16n) | BigInt('0x' + g)
  }
  return n
}

export function expandV6(n: bigint): string {
  const g: string[] = []
  for (let i = 7; i >= 0; i--) g.push(((n >> BigInt(i * 16)) & 0xffffn).toString(16).padStart(4, '0'))
  return g.join(':')
}

/** RFC 5952 compression: the longest run (≥2) of zero groups becomes "::". */
export function compressV6(n: bigint): string {
  const g: string[] = []
  for (let i = 7; i >= 0; i--) g.push(((n >> BigInt(i * 16)) & 0xffffn).toString(16))
  let best = -1
  let bestLen = 0
  for (let i = 0; i < 8; ) {
    if (g[i] !== '0') {
      i++
      continue
    }
    let j = i
    while (j < 8 && g[j] === '0') j++
    if (j - i > bestLen) {
      best = i
      bestLen = j - i
    }
    i = j
  }
  if (bestLen < 2) return g.join(':')
  const left = g.slice(0, best).join(':')
  const right = g.slice(best + bestLen).join(':')
  return left + '::' + right
}

export interface V6Info {
  ip: bigint
  prefix: number
  network: bigint
  first: bigint
  last: bigint
  count: bigint
  kind: string
}

export function parseCidr6(text: string): { ip: bigint; prefix: number } {
  const i = text.lastIndexOf('/')
  const addr = i >= 0 ? text.slice(0, i) : text
  const p = i >= 0 ? text.slice(i + 1).trim() : '128'
  if (!/^\d{1,3}$/.test(p) || Number(p) > 128) throw new Error(tr('Prefix IPv6 harus 0–128.', 'An IPv6 prefix is 0–128.'))
  return { ip: parseV6(addr), prefix: Number(p) }
}

export function info6(ip: bigint, prefix: number): V6Info {
  const host = BigInt(128 - prefix)
  const all = (1n << 128n) - 1n
  const mask = (all << host) & all
  const network = ip & mask
  const last = network | (all >> BigInt(prefix))
  return { ip, prefix, network, first: network, last, count: 1n << host, kind: kind6(ip) }
}

function kind6(ip: bigint): string {
  if (ip === 0n) return tr('Tak ditentukan (::)', 'Unspecified (::)')
  if (ip === 1n) return 'Loopback (::1)'
  const top = Number(ip >> 112n)
  if ((top & 0xffc0) === 0xfe80) return 'Link-local (fe80::/10)'
  if ((top & 0xfe00) === 0xfc00) return tr('Unique local (fc00::/7), setara IP privat', 'Unique local (fc00::/7), like private IPs')
  if ((top & 0xff00) === 0xff00) return 'Multicast (ff00::/8)'
  if (top === 0x2001 && Number((ip >> 96n) & 0xffffn) === 0x0db8) return tr('Dokumentasi (2001:db8::/32)', 'Documentation (2001:db8::/32)')
  if ((top & 0xe000) === 0x2000) return tr('Global unicast (2000::/3)', 'Global unicast (2000::/3)')
  return tr('Lainnya', 'Other')
}
