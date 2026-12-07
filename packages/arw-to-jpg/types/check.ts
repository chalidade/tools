// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.RawSettings, Source.RawSettings>>()
assert<Same<Public.RawDecoded, Source.RawDecoded>>()
assert<Same<typeof Public.NotRawError, typeof Source.NotRawError>>()
assert<Same<typeof Public.RAW_EXTENSIONS, typeof Source.RAW_EXTENSIONS>>()
assert<Same<typeof Public.isRaw, typeof Source.isRaw>>()
assert<Same<typeof Public.canDecodeFully, typeof Source.canDecodeFully>>()
assert<Same<typeof Public.decodeRaw, typeof Source.decodeRaw>>()
assert<Same<typeof Public.embeddedJpeg, typeof Source.embeddedJpeg>>()
