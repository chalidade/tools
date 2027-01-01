// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.slovin, typeof Source.slovin>>()
assert<Same<typeof Public.krejcie, typeof Source.krejcie>>()
assert<Same<typeof Public.cochran, typeof Source.cochran>>()
assert<Same<typeof Public.forMean, typeof Source.forMean>>()
assert<Same<typeof Public.allocate, typeof Source.allocate>>()
