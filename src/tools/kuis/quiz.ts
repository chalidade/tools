export type QType = 'mcq' | 'tf' | 'text'
export interface Question {
  q: string
  type: QType
  /** mcq: the choices (2–6). tf: unused. */
  options: string[]
  /** mcq: index of the right choice, tf: 0 = true / 1 = false, text: unused. */
  answer: number
  /** text: accepted answer. */
  text: string
  seconds: number
}
export interface Quiz {
  title: string
  questions: Question[]
}

export const blankQuestion = (type: QType = 'mcq'): Question => ({
  q: '',
  type,
  options: type === 'mcq' ? ['', '', '', ''] : [],
  answer: 0,
  text: '',
  seconds: 20,
})

const LETTERS = 'abcdef'

/**
 * Rows from CSV/Excel → questions. Columns: question, then the choices, then the answer last
 * (a letter A–F, the choice text, or Benar/Salah/True/False). One answer column and
 * no choices makes a text question.
 */
export function rowsToQuestions(rows: string[][]): Question[] {
  const out: Question[] = []
  for (const raw of rows) {
    const r = raw.map((c) => c.trim())
    while (r.length && !r[r.length - 1]) r.pop()
    if (r.length < 2 || !r[0]) continue
    if (out.length === 0 && /^(pertanyaan|soal|question)$/i.test(r[0])) continue
    const q = r[0]
    const ans = r[r.length - 1]
    const opts = r.slice(1, -1)
    const tf = ans.toLowerCase()
    if (opts.length === 0) {
      if (/^(benar|salah|true|false)$/.test(tf)) out.push({ ...blankQuestion('tf'), q, answer: /^(benar|true)$/.test(tf) ? 0 : 1 })
      else out.push({ ...blankQuestion('text'), q, text: ans })
      continue
    }
    let idx = opts.findIndex((o) => o.toLowerCase() === tf)
    if (idx < 0 && tf.length === 1 && LETTERS.includes(tf) && LETTERS.indexOf(tf) < opts.length) idx = LETTERS.indexOf(tf)
    out.push({ ...blankQuestion('mcq'), q, options: opts.slice(0, 6), answer: Math.max(0, idx) })
  }
  return out
}

export function parseQuiz(text: string): Quiz | null {
  try {
    const v = JSON.parse(text)
    if (!v || !Array.isArray(v.questions)) return null
    const questions: Question[] = v.questions
      .filter((x: unknown) => x && typeof (x as Question).q === 'string')
      .map((x: Partial<Question>) => ({
        q: String(x.q),
        type: x.type === 'tf' || x.type === 'text' ? x.type : 'mcq',
        options: Array.isArray(x.options) ? x.options.map(String).slice(0, 6) : [],
        answer: Number.isInteger(x.answer) ? Math.max(0, x.answer as number) : 0,
        text: typeof x.text === 'string' ? x.text : '',
        seconds: Number.isFinite(x.seconds) ? Math.min(300, Math.max(5, x.seconds as number)) : 20,
      }))
    return { title: typeof v.title === 'string' ? v.title : '', questions }
  } catch {
    return null
  }
}

/** The answer shown when the question is revealed. */
export function answerText(q: Question, tf: [string, string]): string {
  if (q.type === 'tf') return q.answer === 0 ? tf[0] : tf[1]
  if (q.type === 'text') return q.text
  return q.options[q.answer] ?? ''
}
