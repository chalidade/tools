// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Sheet, Source.Sheet>>()
assert<Same<typeof Public.cell, typeof Source.cell>>()
assert<Same<typeof Public.countAt, typeof Source.countAt>>()
assert<Same<Public.Summary, Source.Summary>>()
assert<Same<typeof Public.summarize, typeof Source.summarize>>()
