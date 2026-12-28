// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Color, Source.Color>>()
assert<Same<typeof Public.COLORS, typeof Source.COLORS>>()
assert<Same<typeof Public.byKey, typeof Source.byKey>>()
assert<Same<Public.BandCount, Source.BandCount>>()
assert<Same<typeof Public.roles, typeof Source.roles>>()
assert<Same<typeof Public.decode, typeof Source.decode>>()
assert<Same<typeof Public.encode, typeof Source.encode>>()
assert<Same<typeof Public.series, typeof Source.series>>()
assert<Same<typeof Public.nearestE24, typeof Source.nearestE24>>()
assert<Same<typeof Public.formatOhms, typeof Source.formatOhms>>()
assert<Same<typeof Public.parseOhms, typeof Source.parseOhms>>()
