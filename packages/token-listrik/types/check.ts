// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.TARIF_AS_OF, typeof Source.TARIF_AS_OF>>()
assert<Same<typeof Public.TARIF_SOURCE, typeof Source.TARIF_SOURCE>>()
assert<Same<Public.Golongan, Source.Golongan>>()
assert<Same<typeof Public.GOLONGAN, typeof Source.GOLONGAN>>()
assert<Same<typeof Public.DEFAULT_PPJ, typeof Source.DEFAULT_PPJ>>()
assert<Same<typeof Public.PPN_RATE, typeof Source.PPN_RATE>>()
assert<Same<Public.TokenInput, Source.TokenInput>>()
assert<Same<Public.TokenResult, Source.TokenResult>>()
assert<Same<typeof Public.tokenKwh, typeof Source.tokenKwh>>()
assert<Same<typeof Public.daysLeft, typeof Source.daysLeft>>()
