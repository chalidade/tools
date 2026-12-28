// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Scores, Source.Scores>>()
assert<Same<typeof Public.parseScores, typeof Source.parseScores>>()
assert<Same<typeof Public.nGain, typeof Source.nGain>>()
assert<Same<typeof Public.gainBand, typeof Source.gainBand>>()
assert<Same<Public.Evaluation, Source.Evaluation>>()
assert<Same<typeof Public.evaluate, typeof Source.evaluate>>()
