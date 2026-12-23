// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.between, typeof Source.between>>()
assert<Same<typeof Public.numbers, typeof Source.numbers>>()
assert<Same<typeof Public.pickFrom, typeof Source.pickFrom>>()
assert<Same<typeof Public.randomInt, typeof Source.randomInt>>()
assert<Same<typeof Public.shuffle, typeof Source.shuffle>>()
