// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Level, Source.Level>>()
assert<Same<typeof Public.LEVELS, typeof Source.LEVELS>>()
assert<Same<typeof Public.OFFICE_ACCEPT, typeof Source.OFFICE_ACCEPT>>()
assert<Same<typeof Public.NotOfficeError, typeof Source.NotOfficeError>>()
assert<Same<Public.OfficeResult, Source.OfficeResult>>()
assert<Same<typeof Public.compressOffice, typeof Source.compressOffice>>()
