// Cut-list layout on stock sheets with the MaxRects algorithm (best short
// side fit, Jukka Jylänki's "A Thousand Ways to Pack the Bin"). Each placed
// part is inflated by the saw kerf so neighbours keep a cut's width apart.

export interface Part {
  id: string
  name: string
  w: number
  h: number
  count: number
}

export interface Placed {
  name: string
  x: number
  y: number
  w: number
  h: number
  rotated: boolean
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

function pruneContained(free: Rect[]) {
  for (let i = 0; i < free.length; i++)
    for (let j = i + 1; j < free.length; j++) {
      const a = free[i]
      const b = free[j]
      if (a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h) {
        free.splice(i, 1)
        i--
        break
      }
      if (b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h) {
        free.splice(j, 1)
        j--
      }
    }
}

function split(free: Rect[], used: Rect) {
  const out: Rect[] = []
  for (const f of free) {
    if (used.x >= f.x + f.w || used.x + used.w <= f.x || used.y >= f.y + f.h || used.y + used.h <= f.y) {
      out.push(f)
      continue
    }
    if (used.x > f.x) out.push({ x: f.x, y: f.y, w: used.x - f.x, h: f.h })
    if (used.x + used.w < f.x + f.w) out.push({ x: used.x + used.w, y: f.y, w: f.x + f.w - used.x - used.w, h: f.h })
    if (used.y > f.y) out.push({ x: f.x, y: f.y, w: f.w, h: used.y - f.y })
    if (used.y + used.h < f.y + f.h) out.push({ x: f.x, y: used.y + used.h, w: f.w, h: f.y + f.h - used.y - used.h })
  }
  pruneContained(out)
  return out
}

export function pack(parts: Part[], sheetW: number, sheetH: number, kerf: number, rotate: boolean) {
  const items: { name: string; w: number; h: number }[] = []
  for (const p of parts) for (let i = 0; i < Math.min(500, p.count); i++) if (p.w > 0 && p.h > 0) items.push({ name: p.name, w: p.w, h: p.h })
  items.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h)
  const sheets: { free: Rect[]; placed: Placed[] }[] = []
  const tooBig: string[] = []
  // The sheet grows by one kerf so a part may touch the far edge.
  const W = sheetW + kerf
  const H = sheetH + kerf
  for (const it of items) {
    const fits = (w: number, h: number) => w + kerf <= W + 1e-9 && h + kerf <= H + 1e-9
    if (!fits(it.w, it.h) && !(rotate && fits(it.h, it.w))) {
      tooBig.push(it.name)
      continue
    }
    let done = false
    for (const sh of [...sheets, null]) {
      const s = sh ?? { free: [{ x: 0, y: 0, w: W, h: H }], placed: [] }
      let best: { r: Rect; rot: boolean; score: number } | null = null
      for (const f of s.free)
        for (const rot of rotate ? [false, true] : [false]) {
          const w = (rot ? it.h : it.w) + kerf
          const h = (rot ? it.w : it.h) + kerf
          if (w <= f.w + 1e-9 && h <= f.h + 1e-9) {
            const score = Math.min(f.w - w, f.h - h)
            if (!best || score < best.score) best = { r: { x: f.x, y: f.y, w, h }, rot, score }
          }
        }
      if (best) {
        s.free = split(s.free, best.r)
        s.placed.push({ name: it.name, x: best.r.x, y: best.r.y, w: best.r.w - kerf, h: best.r.h - kerf, rotated: best.rot })
        if (!sh) sheets.push(s)
        done = true
        break
      }
    }
    if (!done) tooBig.push(it.name)
  }
  return {
    sheets: sheets.map((s) => s.placed),
    tooBig,
    used: sheets.reduce((a, s) => a + s.placed.reduce((b, p) => b + p.w * p.h, 0), 0),
  }
}
