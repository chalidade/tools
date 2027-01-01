// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.FormulaError, typeof Source.FormulaError>>()
assert<Same<typeof Public.atoms, typeof Source.atoms>>()
assert<Same<typeof Public.molarMass, typeof Source.molarMass>>()
assert<Same<typeof Public.AVOGADRO, typeof Source.AVOGADRO>>()
assert<Same<typeof Public.ph, typeof Source.ph>>()
