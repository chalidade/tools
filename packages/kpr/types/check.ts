// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.MortgageInput, Source.MortgageInput>>()
assert<Same<Public.Row, Source.Row>>()
assert<Same<Public.YearRow, Source.YearRow>>()
assert<Same<Public.Mortgage, Source.Mortgage>>()
assert<Same<typeof Public.MAX_YEARS, typeof Source.MAX_YEARS>>()
assert<Same<typeof Public.buildMortgage, typeof Source.buildMortgage>>()
assert<Same<typeof Public.maxPrice, typeof Source.maxPrice>>()
assert<Same<typeof Public.mortgageCsv, typeof Source.mortgageCsv>>()
