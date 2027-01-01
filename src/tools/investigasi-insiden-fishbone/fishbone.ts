// Fishbone (Ishikawa) diagram as SVG: the problem at the head on the
// right, a spine, and category bones alternating above and below, each
// with its causes written along short horizontal ribs.

export interface Bone { name: string; causes: string[] }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

/** Wraps text into lines of at most `n` characters at word boundaries. */
function wrap(s: string, n: number) {
  const out: string[] = []
  let line = ''
  for (const w of s.split(/\s+/).filter(Boolean)) {
    if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w } else line = (line + ' ' + w).trim()
  }
  if (line) out.push(line)
  return out.slice(0, 4)
}

export function fishboneSvg(problem: string, bones: Bone[], title = '') {
  const top = bones.filter((_, i) => i % 2 === 0)
  const bottom = bones.filter((_, i) => i % 2 === 1)
  const cols = Math.max(top.length, bottom.length, 1)
  const maxCauses = Math.max(3, ...bones.map((b) => b.causes.filter(Boolean).length))
  const colW = 230, rib = 22, headW = 210
  const boneH = 60 + maxCauses * rib
  const W = 40 + cols * colW + headW + 50
  const spineY = 50 + boneH + 20
  const H = spineY + boneH + 70
  const p: string[] = []
  p.push(`<rect width="100%" height="100%" fill="#fff"/>`)
  if (title) p.push(`<text x="20" y="28" font-size="18" font-weight="700" fill="#111">${esc(title)}</text>`)
  const spineEnd = 40 + cols * colW
  p.push(`<line x1="30" y1="${spineY}" x2="${spineEnd + 10}" y2="${spineY}" stroke="#111" stroke-width="4"/>`)
  p.push(`<polygon points="${spineEnd + 10},${spineY - 10} ${spineEnd + 26},${spineY} ${spineEnd + 10},${spineY + 10}" fill="#111"/>`)
  // head
  const hx = spineEnd + 30, lines = wrap(problem || '…', 22)
  p.push(`<rect x="${hx}" y="${spineY - 55}" width="${headW}" height="110" rx="10" fill="#fdecec" stroke="#c0392b" stroke-width="2"/>`)
  lines.forEach((l, i) => p.push(`<text x="${hx + headW / 2}" y="${spineY - (lines.length - 1) * 10 + i * 20 + 5}" font-size="15" font-weight="700" text-anchor="middle" fill="#111">${esc(l)}</text>`))
  const draw = (b: Bone, i: number, up: boolean) => {
    const x2 = 40 + (i + 1) * colW - 20 // where the bone meets the spine
    const len = boneH
    const x1 = x2 - len * 0.5
    const y1 = up ? spineY - len : spineY + len
    p.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${spineY}" stroke="#333" stroke-width="2.5"/>`)
    p.push(`<rect x="${x1 - 70}" y="${up ? y1 - 30 : y1 + 4}" width="140" height="26" rx="6" fill="#111"/>`)
    p.push(`<text x="${x1}" y="${up ? y1 - 12 : y1 + 22}" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">${esc(clip(b.name, 20))}</text>`)
    b.causes.filter(Boolean).forEach((c, k) => {
      const f = (k + 1) / (maxCauses + 1)
      const y = up ? y1 + (spineY - y1) * f : y1 - (y1 - spineY) * f
      const x = x1 + (x2 - x1) * ((y - y1) / (spineY - y1))
      p.push(`<line x1="${x - 150}" y1="${y}" x2="${x}" y2="${y}" stroke="#888" stroke-width="1.2"/>`)
      p.push(`<text x="${x - 152}" y="${y - 4}" font-size="11.5" fill="#222">${esc(clip(c, 26))}</text>`)
    })
  }
  top.forEach((b, i) => draw(b, i, true))
  bottom.forEach((b, i) => draw(b, i, false))
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">${p.join('')}</svg>`, W, H }
}
