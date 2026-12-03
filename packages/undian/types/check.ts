// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.randomInt, typeof Source.randomInt>>()
assert<Same<typeof Public.parseNames, typeof Source.parseNames>>()
assert<Same<typeof Public.uniqueNames, typeof Source.uniqueNames>>()
assert<Same<Public.DrawEntry, Source.DrawEntry>>()
assert<Same<Public.Mode, Source.Mode>>()
assert<Same<typeof Public.eligible, typeof Source.eligible>>()
assert<Same<typeof Public.currentRound, typeof Source.currentRound>>()
assert<Same<typeof Public.pick, typeof Source.pick>>()
