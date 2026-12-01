/** Picks `n` random words (no immediate repeats). */
export function pickWords(list: string[], n: number, rand: () => number = Math.random): string[] {
  const out: string[] = []
  for (let i = 0; i < n; i++) {
    let w = list[Math.floor(rand() * list.length)]
    if (w === out[i - 1]) w = list[(list.indexOf(w) + 1) % list.length]
    out.push(w)
  }
  return out
}

export interface Score {
  /** Net words per minute: correct characters / 5 per minute. */
  wpm: number
  /** Gross words per minute, mistakes included. */
  raw: number
  accuracy: number
  correctChars: number
  typedChars: number
}

/**
 * Scores the typed text against the target word by word. A word counts only
 * when typed exactly; the last, unfinished word counts for the characters
 * that already match. Spaces between correct words count as correct.
 */
export function score(target: string[], typed: string, seconds: number): Score {
  const parts = typed.split(' ')
  let correct = 0
  let total = 0
  parts.forEach((p, i) => {
    const w = target[i] ?? ''
    const last = i === parts.length - 1
    total += p.length + (last ? 0 : 1)
    if (last) {
      for (let c = 0; c < p.length && c < w.length && p[c] === w[c]; c++) correct++
    } else if (p === w) correct += p.length + 1
  })
  const mins = Math.max(seconds, 1) / 60
  return {
    wpm: Math.round(correct / 5 / mins),
    raw: Math.round(total / 5 / mins),
    accuracy: total ? Math.round((correct / total) * 100) : 100,
    correctChars: correct,
    typedChars: total,
  }
}
