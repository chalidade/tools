// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.HASH_W, typeof Source.HASH_W>>()
assert<Same<typeof Public.HASH_H, typeof Source.HASH_H>>()
assert<Same<typeof Public.dhash, typeof Source.dhash>>()
assert<Same<typeof Public.hamming, typeof Source.hamming>>()
assert<Same<typeof Public.groupSimilar, typeof Source.groupSimilar>>()
assert<Same<typeof Public.hashImage, typeof Source.hashImage>>()
