// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.isPdfFile, typeof Source.isPdfFile>>()
assert<Same<typeof Public.LockedPdfError, typeof Source.LockedPdfError>>()
assert<Same<Public.Layout, Source.Layout>>()
assert<Same<Public.Paper, Source.Paper>>()
assert<Same<typeof Public.PAPER, typeof Source.PAPER>>()
assert<Same<Public.NupOptions, Source.NupOptions>>()
assert<Same<Public.Cell, Source.Cell>>()
assert<Same<typeof Public.sheetSize, typeof Source.sheetSize>>()
assert<Same<typeof Public.cellRects, typeof Source.cellRects>>()
assert<Same<typeof Public.sides, typeof Source.sides>>()
assert<Same<typeof Public.nupPdf, typeof Source.nupPdf>>()
