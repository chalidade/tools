// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Phase, Source.Phase>>()
assert<Same<Public.Lengths, Source.Lengths>>()
assert<Same<typeof Public.DEFAULT_LENGTHS, typeof Source.DEFAULT_LENGTHS>>()
assert<Same<typeof Public.lengthOf, typeof Source.lengthOf>>()
assert<Same<typeof Public.nextPhase, typeof Source.nextPhase>>()
