// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.SCALES, typeof Source.SCALES>>()
assert<Same<typeof Public.UNITS, typeof Source.UNITS>>()
assert<Same<Public.Unit, Source.Unit>>()
assert<Same<Public.Paper, Source.Paper>>()
assert<Same<typeof Public.PAPERS, typeof Source.PAPERS>>()
assert<Same<typeof Public.toPaper, typeof Source.toPaper>>()
assert<Same<typeof Public.toReal, typeof Source.toReal>>()
assert<Same<typeof Public.nearestScale, typeof Source.nearestScale>>()
assert<Same<typeof Public.fitScale, typeof Source.fitScale>>()
