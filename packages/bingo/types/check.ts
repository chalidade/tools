// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.FREE, typeof Source.FREE>>()
assert<Same<typeof Public.numberCard, typeof Source.numberCard>>()
assert<Same<typeof Public.wordCard, typeof Source.wordCard>>()
assert<Same<typeof Public.cards, typeof Source.cards>>()
assert<Same<typeof Public.ballLabel, typeof Source.ballLabel>>()
