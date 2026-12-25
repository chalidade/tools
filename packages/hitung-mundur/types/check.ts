// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.CountEvent, Source.CountEvent>>()
assert<Same<Public.Remaining, Source.Remaining>>()
assert<Same<typeof Public.parseAt, typeof Source.parseAt>>()
assert<Same<typeof Public.formatAt, typeof Source.formatAt>>()
assert<Same<typeof Public.remaining, typeof Source.remaining>>()
assert<Same<typeof Public.nextNewYear, typeof Source.nextNewYear>>()
assert<Same<typeof Public.nextYearly, typeof Source.nextYearly>>()
assert<Same<typeof Public.nextIslamic, typeof Source.nextIslamic>>()
assert<Same<typeof Public.shareQuery, typeof Source.shareQuery>>()
assert<Same<typeof Public.readShared, typeof Source.readShared>>()
