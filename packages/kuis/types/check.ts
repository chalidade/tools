// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.QType, Source.QType>>()
assert<Same<Public.Question, Source.Question>>()
assert<Same<Public.Quiz, Source.Quiz>>()
assert<Same<typeof Public.blankQuestion, typeof Source.blankQuestion>>()
assert<Same<typeof Public.rowsToQuestions, typeof Source.rowsToQuestions>>()
assert<Same<typeof Public.parseQuiz, typeof Source.parseQuiz>>()
assert<Same<typeof Public.answerText, typeof Source.answerText>>()
assert<Same<typeof Public.parseCsv, typeof Source.parseCsv>>()
assert<Same<Public.CsvSeparator, Source.CsvSeparator>>()
