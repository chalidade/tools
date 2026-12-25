// Recipe text → ingredients with amounts, portion scaling, step timers and
// merged shopping lists. Pure functions; the UI lives in BukuResep.tsx.

export interface Ingredient {
  /** Original line, shown when there is no amount to scale. */
  raw: string
  qty: number | null
  /** Canonical unit ('' when counted by piece). */
  unit: string
  /** The unit as written ("tbsp", "cloves"), shown instead of the canonical one unless it is metric. */
  word?: string
  name: string
}

const FRACTIONS: Record<string, number> = { '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅕': 0.2 }

const UNIT_ALIASES: Record<string, string> = {
  g: 'g', gr: 'g', gram: 'g', grams: 'g',
  kg: 'kg', kilo: 'kg', kilogram: 'kg',
  ml: 'ml', mililiter: 'ml', milliliter: 'ml',
  l: 'l', lt: 'l', liter: 'l', litre: 'l',
  sdm: 'sdm', tbsp: 'sdm', tablespoon: 'sdm',
  sdt: 'sdt', tsp: 'sdt', teaspoon: 'sdt',
  cup: 'cup', cups: 'cup', gelas: 'gelas',
  oz: 'oz', lb: 'lb',
  butir: 'butir', buah: 'buah', biji: 'buah', siung: 'siung', lembar: 'lembar', batang: 'batang',
  ruas: 'ruas', bungkus: 'bungkus', sachet: 'sachet', ikat: 'ikat', potong: 'potong', papan: 'papan',
  sendok: 'sdm', piece: 'buah', pieces: 'buah', clove: 'siung', cloves: 'siung', pinch: 'sejumput', sejumput: 'sejumput',
}

const METRIC = new Set(['g', 'kg', 'ml', 'l'])

function parseAmount(s: string): { qty: number; rest: string } | null {
  let m = s.match(/^(\d+)?\s*([½⅓⅔¼¾⅛⅕])\s*/)
  if (m && (m[1] || m[2])) return { qty: Number(m[1] ?? 0) + FRACTIONS[m[2]], rest: s.slice(m[0].length) }
  // "2-3" or "2–3": the upper bound, so shopping never falls short
  m = s.match(/^(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)\b\s*/)
  if (m) return { qty: Number(m[2].replace(',', '.')), rest: s.slice(m[0].length) }
  m = s.match(/^(\d+)\s+(\d+)\/(\d+)\s*/)
  if (m) return { qty: Number(m[1]) + Number(m[2]) / Number(m[3]), rest: s.slice(m[0].length) }
  m = s.match(/^(\d+)\/(\d+)\s*/)
  if (m && Number(m[2])) return { qty: Number(m[1]) / Number(m[2]), rest: s.slice(m[0].length) }
  m = s.match(/^(\d+(?:[.,]\d+)?)\s*/)
  if (m) return { qty: Number(m[1].replace(',', '.')), rest: s.slice(m[0].length) }
  return null
}

export function parseIngredient(line: string): Ingredient {
  const raw = line.replace(/^[\s\-*•·]+/, '').trim()
  const a = parseAmount(raw)
  if (!a) return { raw, qty: null, unit: '', name: raw }
  let rest = a.rest
  let unit = ''
  let word: string | undefined
  const spoon = rest.match(/^sendok\s+(makan|teh)\b\s*/i)
  if (spoon) return { raw, qty: a.qty, unit: spoon[1].toLowerCase() === 'teh' ? 'sdt' : 'sdm', word: spoon[0].trim(), name: rest.slice(spoon[0].length).trim() }
  const w = rest.match(/^([A-Za-z]+)\.?(?=\s|$|\d)/)
  const hit = w && UNIT_ALIASES[w[1].toLowerCase()]
  if (w && hit) {
    unit = hit
    word = w[1]
    rest = rest.slice(w[0].length).trim()
  } else {
    // "250gr" is glued; "2butir" too
    const glued = a.rest.match(/^([A-Za-z]+)/)
    const g = glued && UNIT_ALIASES[glued[1].toLowerCase()]
    if (glued && g) {
      unit = g
      word = glued[1]
      rest = a.rest.slice(glued[0].length).trim()
    }
  }
  return { raw, qty: a.qty, unit, ...(word && !METRIC.has(unit) ? { word } : {}), name: rest.replace(/^(of|dari)\s+/i, '').trim() }
}

export const parseIngredients = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean).map(parseIngredient)

const NICE: [number, string][] = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']]

/** 1.5 → "1½", 0.3333 → "⅓", 2.04 → "2", 12.34 → "12,3" style per locale decimals. */
export function formatQty(n: number, decimal = ','): string {
  if (n >= 20) return String(Math.round(n * 10) / 10).replace('.', decimal)
  const whole = Math.floor(n + 1e-9)
  const frac = n - whole
  if (frac < 0.06) return String(whole)
  if (frac > 0.94) return String(whole + 1)
  let best = NICE[0]
  for (const f of NICE) if (Math.abs(f[0] - frac) < Math.abs(best[0] - frac)) best = f
  if (Math.abs(best[0] - frac) <= 0.045) return `${whole || ''}${best[1]}`
  return String(Math.round(n * 10) / 10).replace('.', decimal)
}

/** Moves g→kg and ml→l when the number gets big, and back when tiny. */
export function tidyUnit(qty: number, unit: string): [number, string] {
  if (unit === 'g' && qty >= 1000) return [qty / 1000, 'kg']
  if (unit === 'ml' && qty >= 1000) return [qty / 1000, 'l']
  if (unit === 'kg' && qty < 0.1) return [qty * 1000, 'g']
  if (unit === 'l' && qty < 0.1) return [qty * 1000, 'ml']
  return [qty, unit]
}

export function scaleIngredient(ing: Ingredient, factor: number, decimal = ','): string {
  if (ing.qty === null) return ing.raw
  const [q, u] = tidyUnit(ing.qty * factor, ing.unit)
  return [formatQty(q, decimal), ing.word ?? u, ing.name].filter(Boolean).join(' ')
}

export interface Timer {
  label: string
  seconds: number
}

/** "rebus 10 menit", "panggang 1,5 jam", "bake 20-25 minutes" → timers (upper bound). */
export function detectTimers(step: string): Timer[] {
  const out: Timer[] = []
  const re = /(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s*(menit|detik|jam|minutes?|mins?|seconds?|secs?|hours?|hrs?)\b/gi
  for (const m of step.matchAll(re)) {
    const n = Number((m[2] ?? m[1]).replace(',', '.'))
    const u = m[3].toLowerCase()
    const mult = u.startsWith('j') || u.startsWith('h') ? 3600 : u.startsWith('m') ? 60 : 1
    const seconds = Math.round(n * mult)
    if (seconds > 0 && seconds <= 24 * 3600) out.push({ label: m[0], seconds })
  }
  return out
}

export function clock(sec: number) {
  const s = Math.max(0, Math.ceil(sec))
  const h = Math.floor(s / 3600)
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export interface Line {
  key: string
  qty: number | null
  unit: string
  word?: string
  name: string
}

/** Sums the same ingredient across recipes (g+kg, ml+l combine); keeps others apart. */
export function mergeShopping(items: { ing: Ingredient; factor: number }[]): Line[] {
  const map = new Map<string, Line>()
  for (const { ing, factor } of items) {
    let qty = ing.qty === null ? null : ing.qty * factor
    let unit = ing.unit
    if (qty !== null && unit === 'kg') [qty, unit] = [qty * 1000, 'g']
    if (qty !== null && unit === 'l') [qty, unit] = [qty * 1000, 'ml']
    const name = ing.name.toLowerCase().replace(/\s+/g, ' ').replace(/,.*$/, '').trim()
    const key = `${name}|${unit}|${qty === null ? 'x' : 'n'}`
    const cur = map.get(key)
    if (cur) {
      if (qty !== null) cur.qty = (cur.qty ?? 0) + qty
    } else map.set(key, { key, qty, unit, ...(ing.word ? { word: ing.word } : {}), name: ing.name.replace(/,.*$/, '').trim() || ing.raw })
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function shoppingText(lines: Line[], title: string, decimal = ','): string {
  const body = lines
    .map((l) => {
      if (l.qty === null) return `☐ ${l.name}`
      const [q, u] = tidyUnit(l.qty, l.unit)
      return `☐ ${[formatQty(q, decimal), l.word ?? u, l.name].filter(Boolean).join(' ')}`
    })
    .join('\n')
  return `${title}\n\n${body}`
}
