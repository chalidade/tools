// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.ClipItem, Source.ClipItem>>()
assert<Same<Public.Rotate, Source.Rotate>>()
assert<Same<Public.Aspect, Source.Aspect>>()
assert<Same<Public.EditOptions, Source.EditOptions>>()
assert<Same<typeof Public.ASPECTS, typeof Source.ASPECTS>>()
assert<Same<typeof Public.rotated, typeof Source.rotated>>()
assert<Same<typeof Public.outputSize, typeof Source.outputSize>>()
assert<Same<typeof Public.placeFrame, typeof Source.placeFrame>>()
assert<Same<typeof Public.editVideo, typeof Source.editVideo>>()
assert<Same<typeof Public.UnsupportedMediaError, typeof Source.UnsupportedMediaError>>()
assert<Same<typeof Public.NoEncoderError, typeof Source.NoEncoderError>>()
assert<Same<typeof Public.hasWebCodecs, typeof Source.hasWebCodecs>>()
assert<Same<Public.MediaInfo, Source.MediaInfo>>()
assert<Same<typeof Public.probeMedia, typeof Source.probeMedia>>()
assert<Same<typeof Public.isCanceled, typeof Source.isCanceled>>()
