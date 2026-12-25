// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Table, Source.Table>>()
assert<Same<Public.Paper, Source.Paper>>()
assert<Same<typeof Public.parseNames, typeof Source.parseNames>>()
assert<Same<typeof Public.roster, typeof Source.roster>>()
assert<Same<typeof Public.tablePdf, typeof Source.tablePdf>>()
assert<Same<typeof Public.tableXlsx, typeof Source.tableXlsx>>()
