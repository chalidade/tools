// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.VideoOut, Source.VideoOut>>()
assert<Same<Public.Resolution, Source.Resolution>>()
assert<Same<Public.Quality, Source.Quality>>()
assert<Same<typeof Public.OUTPUTS, typeof Source.OUTPUTS>>()
assert<Same<typeof Public.targetSize, typeof Source.targetSize>>()
assert<Same<typeof Public.canCopy, typeof Source.canCopy>>()
assert<Same<typeof Public.TooBigError, typeof Source.TooBigError>>()
assert<Same<typeof Public.convertVideo, typeof Source.convertVideo>>()
assert<Same<typeof Public.UnsupportedMediaError, typeof Source.UnsupportedMediaError>>()
assert<Same<typeof Public.NoEncoderError, typeof Source.NoEncoderError>>()
assert<Same<typeof Public.hasWebCodecs, typeof Source.hasWebCodecs>>()
assert<Same<Public.MediaInfo, Source.MediaInfo>>()
assert<Same<typeof Public.probeMedia, typeof Source.probeMedia>>()
assert<Same<typeof Public.isCanceled, typeof Source.isCanceled>>()
