// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.ALGORITHMS, typeof Source.ALGORITHMS>>()
assert<Same<Public.Algorithm, Source.Algorithm>>()
assert<Same<typeof Public.hashers, typeof Source.hashers>>()
assert<Same<typeof Public.hashText, typeof Source.hashText>>()
