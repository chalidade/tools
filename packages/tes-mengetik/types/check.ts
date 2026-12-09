// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.pickWords, typeof Source.pickWords>>()
assert<Same<Public.Score, Source.Score>>()
assert<Same<typeof Public.score, typeof Source.score>>()
assert<Same<typeof Public.WORDS_ID, typeof Source.WORDS_ID>>()
assert<Same<typeof Public.WORDS_EN, typeof Source.WORDS_EN>>()
