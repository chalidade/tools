// The phases of a sets × reps workout, in order. Pure, no DOM.

export interface Phase {
  kind: 'ready' | 'hold' | 'relax' | 'rest' | 'done'
  set: number
  rep: number
  /** Seconds. */
  len: number
}

/** Get ready (5 s), then every rep (hold, relax between reps) and the rest between sets. Times in seconds. */
export function plan(sets: number, reps: number, hold: number, relax: number, rest: number): Phase[] {
  const out: Phase[] = [{ kind: 'ready', set: 1, rep: 0, len: 5 }]
  for (let s = 1; s <= sets; s++) {
    for (let r = 1; r <= reps; r++) {
      out.push({ kind: 'hold', set: s, rep: r, len: hold })
      if (relax > 0 && r < reps) out.push({ kind: 'relax', set: s, rep: r, len: relax })
    }
    if (s < sets && rest > 0) out.push({ kind: 'rest', set: s, rep: reps, len: rest })
  }
  out.push({ kind: 'done', set: sets, rep: reps, len: 0 })
  return out
}

/** Length of the whole workout in seconds. */
export const totalSeconds = (phases: Phase[]) => phases.reduce((a, p) => a + p.len, 0)
