// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.SlideshowJob, Source.SlideshowJob>>()
assert<Same<typeof Public.drawFrame, typeof Source.drawFrame>>()
assert<Same<typeof Public.decodeSong, typeof Source.decodeSong>>()
assert<Same<typeof Public.songLength, typeof Source.songLength>>()
assert<Same<typeof Public.makeSlideshow, typeof Source.makeSlideshow>>()
assert<Same<Public.RatioId, Source.RatioId>>()
assert<Same<typeof Public.SIZES, typeof Source.SIZES>>()
assert<Same<Public.Options, Source.Options>>()
assert<Same<Public.Layer, Source.Layer>>()
assert<Same<typeof Public.totalSeconds, typeof Source.totalSeconds>>()
assert<Same<typeof Public.effectiveFade, typeof Source.effectiveFade>>()
assert<Same<typeof Public.layersAt, typeof Source.layersAt>>()
assert<Same<typeof Public.coverSource, typeof Source.coverSource>>()
assert<Same<typeof Public.songFrame, typeof Source.songFrame>>()
assert<Same<typeof Public.gainAt, typeof Source.gainAt>>()
assert<Same<typeof Public.UnreadableImageError, typeof Source.UnreadableImageError>>()
assert<Same<Public.DecodedImage, Source.DecodedImage>>()
assert<Same<typeof Public.decodeImage, typeof Source.decodeImage>>()
assert<Same<typeof Public.NoEncoderError, typeof Source.NoEncoderError>>()
assert<Same<typeof Public.hasWebCodecs, typeof Source.hasWebCodecs>>()
