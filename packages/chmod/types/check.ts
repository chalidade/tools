// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.ROLES, typeof Source.ROLES>>()
assert<Same<typeof Public.BITS, typeof Source.BITS>>()
assert<Same<typeof Public.toGrid, typeof Source.toGrid>>()
assert<Same<typeof Public.fromGrid, typeof Source.fromGrid>>()
assert<Same<typeof Public.octal, typeof Source.octal>>()
assert<Same<typeof Public.symbolic, typeof Source.symbolic>>()
assert<Same<typeof Public.parseMode, typeof Source.parseMode>>()
