// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Kind, Source.Kind>>()
assert<Same<Public.SignPreset, Source.SignPreset>>()
assert<Same<typeof Public.PRESETS, typeof Source.PRESETS>>()
assert<Same<typeof Public.KIND_COLOR, typeof Source.KIND_COLOR>>()
assert<Same<typeof Public.wrapText, typeof Source.wrapText>>()
