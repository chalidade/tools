// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.isPdfFile, typeof Source.isPdfFile>>()
assert<Same<typeof Public.LockedPdfError, typeof Source.LockedPdfError>>()
assert<Same<Public.GrayMode, Source.GrayMode>>()
assert<Same<Public.GrayOptions, Source.GrayOptions>>()
assert<Same<typeof Public.convertPixels, typeof Source.convertPixels>>()
assert<Same<typeof Public.DPI_VALUES, typeof Source.DPI_VALUES>>()
assert<Same<typeof Public.grayscalePdf, typeof Source.grayscalePdf>>()
