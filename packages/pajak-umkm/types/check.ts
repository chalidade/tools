// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.TAX_AS_OF, typeof Source.TAX_AS_OF>>()
assert<Same<typeof Public.VAT_PRESETS, typeof Source.VAT_PRESETS>>()
assert<Same<typeof Public.UMKM_RATE, typeof Source.UMKM_RATE>>()
assert<Same<typeof Public.UMKM_CEILING, typeof Source.UMKM_CEILING>>()
assert<Same<typeof Public.UMKM_FREE_INDIVIDUAL, typeof Source.UMKM_FREE_INDIVIDUAL>>()
assert<Same<typeof Public.addVat, typeof Source.addVat>>()
assert<Same<typeof Public.splitVat, typeof Source.splitVat>>()
assert<Same<Public.Payer, Source.Payer>>()
assert<Same<Public.MonthTax, Source.MonthTax>>()
assert<Same<typeof Public.umkmYear, typeof Source.umkmYear>>()
