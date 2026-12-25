// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.ColumnResult, Source.ColumnResult>>()
assert<Same<Public.Summary, Source.Summary>>()
assert<Same<typeof Public.digits, typeof Source.digits>>()
assert<Same<typeof Public.summarize, typeof Source.summarize>>()
