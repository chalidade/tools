// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.shiftPitch, typeof Source.shiftPitch>>()
assert<Same<typeof Public.MIN_SEMITONES, typeof Source.MIN_SEMITONES>>()
assert<Same<typeof Public.MAX_SEMITONES, typeof Source.MAX_SEMITONES>>()
assert<Same<typeof Public.pitchRatio, typeof Source.pitchRatio>>()
assert<Same<ConstructorParameters<typeof Public.PitchShifter>, ConstructorParameters<typeof Source.PitchShifter>>>()
assert<Same<Public.PitchShifter['push'], Source.PitchShifter['push']>>()
assert<Same<Public.PitchShifter['flush'], Source.PitchShifter['flush']>>()
assert<Same<typeof Public.shiftAll, typeof Source.shiftAll>>()
assert<Same<typeof Public.wavBlob, typeof Source.wavBlob>>()
assert<Same<typeof Public.shiftedKey, typeof Source.shiftedKey>>()
assert<Same<typeof Public.detectKey, typeof Source.detectKey>>()
assert<Same<typeof Public.UnsupportedMediaError, typeof Source.UnsupportedMediaError>>()
assert<Same<typeof Public.NoEncoderError, typeof Source.NoEncoderError>>()
assert<Same<typeof Public.hasWebCodecs, typeof Source.hasWebCodecs>>()
assert<Same<Public.MediaInfo, Source.MediaInfo>>()
assert<Same<typeof Public.probeMedia, typeof Source.probeMedia>>()
assert<Same<typeof Public.isCanceled, typeof Source.isCanceled>>()
assert<Same<Public.AudioOut, Source.AudioOut>>()
assert<Same<Public.SpeedProcessor, Source.SpeedProcessor>>()
