import { mean } from '@/lib/stats'
import { paired } from '../uji-statistik-dasar/tests'

// Training evaluation: per participant pre/post score, gain and Hake's
// normalized gain g = (post − pre) / (max − pre); class g from the means.
// High ≥ 0.7, medium 0.3–0.7, low < 0.3 (Hake 1998). Paired t-test for the
// whole group.

export interface Scores {
  name: string
  pre: number
  post: number
}

const n = (s: string) => (s === '' ? NaN : Number(s.replace(',', '.')))

/** "Andi⇥55⇥80" lines (tab, semicolon or comma between columns); other lines are skipped. */
export function parseScores(text: string): Scores[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.split(/[\t;]/.test(l) ? /[\t;]/ : /,(?=\s*\d)/).map((c) => c.trim()))
    .filter((c) => c.length >= 3)
    .map(([name, a, b]) => ({ name, pre: n(a), post: n(b) }))
    .filter((r) => Number.isFinite(r.pre) && Number.isFinite(r.post))
}

/** Hake's normalized gain, or null when the pre-test already was the maximum. */
export const nGain = (pre: number, post: number, max: number): number | null => (max > pre ? (post - pre) / (max - pre) : null)

export const gainBand = (g: number): 'high' | 'medium' | 'low' => (g >= 0.7 ? 'high' : g >= 0.3 ? 'medium' : 'low')

export interface Evaluation {
  meanPre: number
  meanPost: number
  /** N-gain of the group, from its means. */
  g: number | null
  improved: number
  passedPre: number
  passedPost: number
  /** Paired t-test; null with fewer than two rows or no spread. */
  t: { t: number; df: number; p: number } | null
}

export function evaluate(rows: Scores[], max: number, pass: number): Evaluation {
  const pre = rows.map((r) => r.pre)
  const post = rows.map((r) => r.post)
  const meanPre = mean(pre)
  const meanPost = mean(post)
  const tt = paired(post, pre)
  return {
    meanPre,
    meanPost,
    g: nGain(meanPre, meanPost, max),
    improved: rows.filter((r) => r.post > r.pre).length,
    passedPre: pre.filter((v) => v >= pass).length,
    passedPost: post.filter((v) => v >= pass).length,
    t: tt && Number.isFinite(tt.t) ? { t: tt.t, df: tt.df, p: tt.p } : null,
  }
}
