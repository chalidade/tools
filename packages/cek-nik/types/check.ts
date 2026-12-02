// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.NikInfo, Source.NikInfo>>()
assert<Same<typeof Public.titleCase, typeof Source.titleCase>>()
assert<Same<Public.Wilayah, Source.Wilayah>>()
assert<Same<typeof Public.parseWilayah, typeof Source.parseWilayah>>()
assert<Same<typeof Public.loadWilayah, typeof Source.loadWilayah>>()
assert<Same<typeof Public.cleanNik, typeof Source.cleanNik>>()
assert<Same<typeof Public.daysIn, typeof Source.daysIn>>()
assert<Same<typeof Public.parseNik, typeof Source.parseNik>>()
assert<Same<typeof Public.birthCandidates, typeof Source.birthCandidates>>()
assert<Same<typeof Public.ageOn, typeof Source.ageOn>>()
