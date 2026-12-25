// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Size, Source.Size>>()
assert<Same<typeof Public.SIZES, typeof Source.SIZES>>()
assert<Same<typeof Public.pairsOf, typeof Source.pairsOf>>()
assert<Same<typeof Public.buildDeck, typeof Source.buildDeck>>()
assert<Same<Public.Best, Source.Best>>()
assert<Same<typeof Public.isBetter, typeof Source.isBetter>>()
