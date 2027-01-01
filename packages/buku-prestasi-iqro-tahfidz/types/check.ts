// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.SURAH_NAMES, typeof Source.SURAH_NAMES>>()
assert<Same<typeof Public.AYAT, typeof Source.AYAT>>()
assert<Same<typeof Public.TOTAL_AYAT, typeof Source.TOTAL_AYAT>>()
assert<Same<typeof Public.JUZ_START, typeof Source.JUZ_START>>()
assert<Same<typeof Public.verseIndex, typeof Source.verseIndex>>()
assert<Same<typeof Public.juzOf, typeof Source.juzOf>>()
assert<Same<typeof Public.memorized, typeof Source.memorized>>()
