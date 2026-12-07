// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Verdict, Source.Verdict>>()
assert<Same<Public.SummaryRow, Source.SummaryRow>>()
assert<Same<Public.SummaryLabels, Source.SummaryLabels>>()
assert<Same<typeof Public.buildSummary, typeof Source.buildSummary>>()
assert<Same<typeof Public.keyLabel, typeof Source.keyLabel>>()
assert<Same<typeof Public.coverage, typeof Source.coverage>>()
assert<Same<typeof Public.cellAt, typeof Source.cellAt>>()
