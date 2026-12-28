// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Utm, Source.Utm>>()
assert<Same<typeof Public.zoneOf, typeof Source.zoneOf>>()
assert<Same<typeof Public.centralMeridian, typeof Source.centralMeridian>>()
assert<Same<typeof Public.bandOf, typeof Source.bandOf>>()
assert<Same<typeof Public.toUtm, typeof Source.toUtm>>()
assert<Same<typeof Public.fromUtm, typeof Source.fromUtm>>()
assert<Same<typeof Public.parseAngle, typeof Source.parseAngle>>()
assert<Same<typeof Public.toDms, typeof Source.toDms>>()
assert<Same<typeof Public.convertLine, typeof Source.convertLine>>()
