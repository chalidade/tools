// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Metal, Source.Metal>>()
assert<Same<typeof Public.SIZES, typeof Source.SIZES>>()
assert<Same<typeof Public.AMBIENT, typeof Source.AMBIENT>>()
assert<Same<typeof Public.MCB, typeof Source.MCB>>()
assert<Same<Public.Input, Source.Input>>()
assert<Same<typeof Public.ampacity, typeof Source.ampacity>>()
assert<Same<typeof Public.dropPercent, typeof Source.dropPercent>>()
assert<Same<typeof Public.size, typeof Source.size>>()
