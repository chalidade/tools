// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Pair, Source.Pair>>()
assert<Same<Public.Field, Source.Field>>()
assert<Same<Public.Block, Source.Block>>()
assert<Same<Public.Letter, Source.Letter>>()
assert<Same<Public.Values, Source.Values>>()
assert<Same<Public.Template, Source.Template>>()
assert<Same<typeof Public.dayDate, typeof Source.dayDate>>()
assert<Same<typeof Public.TEMPLATES, typeof Source.TEMPLATES>>()
assert<Same<typeof Public.formattedDate, typeof Source.formattedDate>>()
assert<Same<typeof Public.headerLine, typeof Source.headerLine>>()
assert<Same<typeof Public.letterPdf, typeof Source.letterPdf>>()
assert<Same<typeof Public.letterDocx, typeof Source.letterDocx>>()
