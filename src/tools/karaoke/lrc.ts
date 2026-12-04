// LRC lyrics: "[mm:ss.xx]line". Several stamps on one line repeat it; lines
// without a stamp are kept (untimed) so pasted plain lyrics can be tapped in.

export interface Line {
  /** Seconds, or null while not timed yet. */
  t: number | null
  text: string
}

export function parseLrc(text: string): Line[] {
  const out: Line[] = []
  for (const raw of text.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)]
    const words = raw.replace(/\[[^\]]*\]/g, '').trim()
    // Tag lines like [ar:…] [ti:…] carry no lyrics.
    if (!stamps.length && /^\[[a-z]+:/i.test(raw.trim())) continue
    if (!stamps.length) {
      if (words) out.push({ t: null, text: words })
      continue
    }
    for (const m of stamps) out.push({ t: Number(m[1]) * 60 + Number(m[2].replace(':', '.')), text: words })
  }
  const timed = out.filter((l) => l.t !== null)
  return timed.length === out.length ? timed.sort((a, b) => a.t! - b.t!) : out
}

const stamp = (s: number) => {
  const m = Math.floor(s / 60)
  const sec = (s - m * 60).toFixed(2).padStart(5, '0')
  return `[${String(m).padStart(2, '0')}:${sec}]`
}

export const toLrc = (lines: Line[]) => lines.map((l) => (l.t === null ? l.text : `${stamp(l.t)}${l.text}`)).join('\n')

/** Index of the line being sung at time t (−1 before the first). */
export function lineAt(lines: Line[], t: number) {
  let k = -1
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].t
    if (s === null) break
    if (s <= t) k = i
    else break
  }
  return k
}
