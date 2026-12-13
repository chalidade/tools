// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Trip, Source.Trip>>()
assert<Same<typeof Public.tripCost, typeof Source.tripCost>>()
assert<Same<Public.Tax, Source.Tax>>()
assert<Same<typeof Public.vehicleTax, typeof Source.vehicleTax>>()
assert<Same<typeof Public.FUEL_AS_OF, typeof Source.FUEL_AS_OF>>()
assert<Same<typeof Public.FUELS, typeof Source.FUELS>>()
assert<Same<typeof Public.TAX_AS_OF, typeof Source.TAX_AS_OF>>()
assert<Same<Public.VehicleKind, Source.VehicleKind>>()
assert<Same<typeof Public.PRESETS, typeof Source.PRESETS>>()
assert<Same<typeof Public.BOBOT, typeof Source.BOBOT>>()
assert<Same<typeof Public.SWDKLLJ, typeof Source.SWDKLLJ>>()
assert<Same<typeof Public.STNK_NEW, typeof Source.STNK_NEW>>()
assert<Same<typeof Public.TNKB_NEW, typeof Source.TNKB_NEW>>()
