// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.rCrit, typeof Source.rCrit>>()
assert<Same<typeof Public.parseGrid, typeof Source.parseGrid>>()
assert<Same<typeof Public.cronbach, typeof Source.cronbach>>()
assert<Same<Public.ItemResult, Source.ItemResult>>()
assert<Same<typeof Public.analyse, typeof Source.analyse>>()
assert<Same<typeof Public.alphaLabel, typeof Source.alphaLabel>>()
