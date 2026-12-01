// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.BarcodeType, Source.BarcodeType>>()
assert<Same<typeof Public.TYPES, typeof Source.TYPES>>()
assert<Same<Public.EncodeError, Source.EncodeError>>()
assert<Same<Public.Encoded, Source.Encoded>>()
assert<Same<Public.EncodeResult, Source.EncodeResult>>()
assert<Same<typeof Public.checkDigit, typeof Source.checkDigit>>()
assert<Same<typeof Public.code128Values, typeof Source.code128Values>>()
assert<Same<typeof Public.encodeBarcode, typeof Source.encodeBarcode>>()
assert<Same<Public.DrawOpts, Source.DrawOpts>>()
assert<Same<Public.Drawing, Source.Drawing>>()
assert<Same<typeof Public.drawBarcode, typeof Source.drawBarcode>>()
assert<Same<typeof Public.drawingToSvg, typeof Source.drawingToSvg>>()
assert<Same<typeof Public.parseLines, typeof Source.parseLines>>()
