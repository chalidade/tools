// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Field, Source.Field>>()
assert<Same<typeof Public.CronError, typeof Source.CronError>>()
assert<Same<Public.Parsed, Source.Parsed>>()
assert<Same<typeof Public.parseCron, typeof Source.parseCron>>()
assert<Same<typeof Public.nextRuns, typeof Source.nextRuns>>()
assert<Same<typeof Public.describe, typeof Source.describe>>()
