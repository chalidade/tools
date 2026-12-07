// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.LIMITS, typeof Source.LIMITS>>()
assert<Same<Public.Limit, Source.Limit>>()
assert<Same<typeof Public.MAX_BYTES, typeof Source.MAX_BYTES>>()
assert<Same<typeof Public.planSegments, typeof Source.planSegments>>()
assert<Same<typeof Public.videoBitrateFor, typeof Source.videoBitrateFor>>()
assert<Same<typeof Public.statusSize, typeof Source.statusSize>>()
assert<Same<typeof Public.cutSegment, typeof Source.cutSegment>>()
assert<Same<typeof Public.UnsupportedMediaError, typeof Source.UnsupportedMediaError>>()
assert<Same<typeof Public.NoEncoderError, typeof Source.NoEncoderError>>()
assert<Same<typeof Public.hasWebCodecs, typeof Source.hasWebCodecs>>()
assert<Same<Public.MediaInfo, Source.MediaInfo>>()
assert<Same<typeof Public.probeMedia, typeof Source.probeMedia>>()
assert<Same<typeof Public.isCanceled, typeof Source.isCanceled>>()
