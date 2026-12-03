// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Heir, Source.Heir>>()
assert<Same<Public.Heirs, Source.Heirs>>()
assert<Same<Public.Frac, Source.Frac>>()
assert<Same<typeof Public.frac, typeof Source.frac>>()
assert<Same<typeof Public.value, typeof Source.value>>()
assert<Same<Public.Basis, Source.Basis>>()
assert<Same<Public.Share, Source.Share>>()
assert<Same<Public.Rule, Source.Rule>>()
assert<Same<Public.Blocked, Source.Blocked>>()
assert<Same<Public.FaraidResult, Source.FaraidResult>>()
assert<Same<typeof Public.MAX, typeof Source.MAX>>()
assert<Same<typeof Public.faraid, typeof Source.faraid>>()
assert<Same<typeof Public.netEstate, typeof Source.netEstate>>()
