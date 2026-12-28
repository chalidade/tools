// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Level, Source.Level>>()
assert<Same<typeof Public.level, typeof Source.level>>()
assert<Same<typeof Public.LEVEL_COLOR, typeof Source.LEVEL_COLOR>>()
assert<Same<typeof Public.levelName, typeof Source.levelName>>()
assert<Same<typeof Public.LIKELIHOOD, typeof Source.LIKELIHOOD>>()
assert<Same<typeof Public.SEVERITY, typeof Source.SEVERITY>>()
assert<Same<typeof Public.CONTROLS, typeof Source.CONTROLS>>()
assert<Same<Public.ControlKey, Source.ControlKey>>()
assert<Same<Public.RiskRow, Source.RiskRow>>()
