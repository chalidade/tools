// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.HARI, typeof Source.HARI>>()
assert<Same<typeof Public.PASARAN, typeof Source.PASARAN>>()
assert<Same<typeof Public.WUKU, typeof Source.WUKU>>()
assert<Same<typeof Public.BULAN_JAWA, typeof Source.BULAN_JAWA>>()
assert<Same<typeof Public.jdn, typeof Source.jdn>>()
assert<Same<typeof Public.fromJdn, typeof Source.fromJdn>>()
assert<Same<Public.Weton, Source.Weton>>()
assert<Same<typeof Public.wetonOfJdn, typeof Source.wetonOfJdn>>()
assert<Same<typeof Public.wetonOf, typeof Source.wetonOf>>()
assert<Same<typeof Public.tanggalJawa, typeof Source.tanggalJawa>>()
assert<Same<typeof Public.findWeton, typeof Source.findWeton>>()
assert<Same<typeof Public.validDate, typeof Source.validDate>>()
