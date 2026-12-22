// Shopping list model: items, totals, WhatsApp text, and a link that carries
// the whole list in the address fragment (never sent to a server).

export interface Item {
  id: string
  name: string
  qty: number
  unit: string
  /** Estimated price per unit, rupiah; 0 = unknown. */
  price: number
  /** Store or category the item belongs to ("" = none). */
  group: string
  done: boolean
}

export const lineTotal = (i: Item) => i.qty * i.price
export const total = (items: Item[]) => items.reduce((s, i) => s + lineTotal(i), 0)

/** Items by group (groups in order of first appearance, "" last), checked ones at the bottom of each. */
export function grouped(items: Item[]): { group: string; items: Item[] }[] {
  const order: string[] = []
  for (const i of items) if (!order.includes(i.group)) order.push(i.group)
  order.sort((a, b) => (a === '' ? 1 : b === '' ? -1 : 0))
  return order.map((g) => ({ group: g, items: items.filter((i) => i.group === g).sort((a, b) => Number(a.done) - Number(b.done)) }))
}

const fmtQty = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',')

export function toText(items: Item[], title: string, fmtMoney: (n: number) => string, withPrice: boolean): string {
  const lines: string[] = [title]
  for (const g of grouped(items.filter((i) => !i.done))) {
    lines.push('', g.group ? `*${g.group}*` : '')
    for (const i of g.items) lines.push(`☐ ${[fmtQty(i.qty), i.unit, i.name].filter(Boolean).join(' ')}${withPrice && i.price ? ` — ${fmtMoney(lineTotal(i))}` : ''}`)
  }
  const sum = total(items.filter((i) => !i.done))
  if (withPrice && sum) lines.push('', `Total ≈ ${fmtMoney(sum)}`)
  return lines.join('\n').replace(/\n{3,}/g, '\n\n')
}

/** "2 kg beras", "telur 10", "gula" → item fields. A leading or trailing number is the quantity. */
export function parseLine(s: string): { name: string; qty: number; unit: string } | null {
  const t = s.trim().replace(/^[-•*☐\s]+/, '')
  if (!t) return null
  const unitRe = '(kg|g|gr|gram|ons|l|liter|ml|bks|bungkus|pcs|buah|butir|biji|ikat|botol|kaleng|sachet|renteng|dus|karton|pak|lusin|sisir|tandan)'
  let m = t.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*${unitRe}?\\s+(.+)$`, 'i'))
  if (m) return { qty: parseFloat(m[1].replace(',', '.')), unit: (m[2] ?? '').toLowerCase(), name: m[3].trim() }
  m = t.match(new RegExp(`^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*${unitRe}?$`, 'i'))
  if (m) return { qty: parseFloat(m[2].replace(',', '.')), unit: (m[3] ?? '').toLowerCase(), name: m[1].trim() }
  return { qty: 1, unit: '', name: t }
}

// ---- share link: JSON → (deflate-raw when available) → base64url ----
const toB64 = (u: Uint8Array) => {
  let s = ''
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const w = stream.writable.getWriter()
  void w.write(bytes as BufferSource).then(() => w.close())
  return new Uint8Array(await new Response(stream.readable).arrayBuffer())
}

/** [name, qty, unit, price, group] per item (checked state is not shared). */
export async function encodeList(items: Item[]): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(items.map((i) => [i.name, i.qty, i.unit, i.price, i.group])))
  if (typeof CompressionStream === 'undefined') return 'p' + toB64(raw)
  return 'z' + toB64(await pipe(raw, new CompressionStream('deflate-raw')))
}

export async function decodeList(s: string, newId: () => string): Promise<Item[]> {
  const bytes = fromB64(s.slice(1))
  const raw = s[0] === 'z' ? await pipe(bytes, new DecompressionStream('deflate-raw')) : bytes
  const rows = JSON.parse(new TextDecoder().decode(raw))
  if (!Array.isArray(rows)) throw new Error('bad list')
  return rows.slice(0, 500).map((r: unknown[]) => ({
    id: newId(),
    name: String(r[0] ?? '').slice(0, 120),
    qty: Number(r[1]) > 0 ? Number(r[1]) : 1,
    unit: String(r[2] ?? '').slice(0, 20),
    price: Number(r[3]) > 0 ? Number(r[3]) : 0,
    group: String(r[4] ?? '').slice(0, 40),
    done: false,
  }))
}

/** Items that other tools (Buku Resep) leave for this one. */
export const INCOMING_KEY = 'tools:daftar-belanja:incoming'
