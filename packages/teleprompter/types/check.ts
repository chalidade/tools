// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.PrompterSettings, Source.PrompterSettings>>()
assert<Same<typeof Public.PROMPTER_DEFAULTS, typeof Source.PROMPTER_DEFAULTS>>()
assert<Same<typeof Public.SPEED_MIN, typeof Source.SPEED_MIN>>()
assert<Same<typeof Public.SPEED_MAX, typeof Source.SPEED_MAX>>()
assert<Same<typeof Public.SPEED_STEP, typeof Source.SPEED_STEP>>()
assert<Same<typeof Public.restoreSettings, typeof Source.restoreSettings>>()
assert<Same<typeof Public.clampSpeed, typeof Source.clampSpeed>>()
assert<Same<typeof Public.wordCount, typeof Source.wordCount>>()
assert<Same<typeof Public.advance, typeof Source.advance>>()
assert<Same<typeof Public.scrollMinutes, typeof Source.scrollMinutes>>()
