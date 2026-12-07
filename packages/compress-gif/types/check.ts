// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.GifOptions, Source.GifOptions>>()
assert<Same<Public.GifResult, Source.GifResult>>()
assert<Same<typeof Public.hasImageDecoder, typeof Source.hasImageDecoder>>()
assert<Same<typeof Public.compressGif, typeof Source.compressGif>>()
