// Local text similarity: word shingles (n-grams) after normalising case,
// punctuation and a few Indonesian/English affix-free stop words, giving
// Jaccard and containment (how much of the paraphrase is copied from the
// source), the shared runs of ≥ n words to highlight in both texts, and a
// per-sentence best match.

const STOP = new Set('yang dan di ke dari ini itu dengan untuk pada adalah dalam tidak akan juga atau oleh sebagai karena bahwa the a an of and to in is are for on with as by that this be it'.split(' '))

export interface Tok { w: string; start: number; end: number }

export function tokens(text: string): Tok[] {
  const out: Tok[] = []
  for (const m of text.matchAll(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu)) out.push({ w: m[0].toLowerCase(), start: m.index!, end: m.index! + m[0].length })
  return out
}

const key = (ts: Tok[], i: number, n: number) => ts.slice(i, i + n).map((t) => t.w).join(' ')

export function compare(a: string, b: string, n = 3, ignoreStop = false) {
  const ta = tokens(a).filter((t) => !ignoreStop || !STOP.has(t.w))
  const tb = tokens(b).filter((t) => !ignoreStop || !STOP.has(t.w))
  const sa = new Set<string>(), sb = new Set<string>()
  for (let i = 0; i + n <= ta.length; i++) sa.add(key(ta, i, n))
  for (let i = 0; i + n <= tb.length; i++) sb.add(key(tb, i, n))
  let inter = 0
  for (const k of sb) if (sa.has(k)) inter++
  const union = sa.size + sb.size - inter
  // mark tokens covered by a shared n-gram
  const markA = Array.from({ length: ta.length }, () => false), markB = Array.from({ length: tb.length }, () => false)
  for (let i = 0; i + n <= ta.length; i++) if (sb.has(key(ta, i, n))) for (let k = 0; k < n; k++) markA[i + k] = true
  for (let i = 0; i + n <= tb.length; i++) if (sa.has(key(tb, i, n))) for (let k = 0; k < n; k++) markB[i + k] = true
  const spans = (ts: Tok[], mark: boolean[]) => {
    const out: [number, number][] = []
    for (let i = 0; i < ts.length; i++) if (mark[i]) { let j = i; while (j + 1 < ts.length && mark[j + 1]) j++; out.push([ts[i].start, ts[j].end]); i = j }
    return out
  }
  const copiedB = tb.length ? markB.filter(Boolean).length / tb.length : 0
  return {
    jaccard: union ? inter / union : 0,
    containment: sb.size ? inter / sb.size : 0,
    copiedWords: copiedB,
    spansA: spans(ta, markA), spansB: spans(tb, markB),
    wordsA: ta.length, wordsB: tb.length,
    longest: longestRun(ta, tb),
  }
}

function longestRun(a: Tok[], b: Tok[]) {
  let best = 0, end = 0
  let prev = Array.from({ length: b.length + 1 }, () => 0)
  for (let i = 1; i <= a.length; i++) {
    const cur = Array.from({ length: b.length + 1 }, () => 0)
    for (let j = 1; j <= b.length; j++) if (a[i - 1].w === b[j - 1].w) { cur[j] = prev[j - 1] + 1; if (cur[j] > best) { best = cur[j]; end = i } }
    prev = cur
  }
  return { words: best, text: a.slice(end - best, end).map((t) => t.w).join(' ') }
}

export const sentences = (t: string) => t.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 4)
