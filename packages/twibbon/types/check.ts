// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.findHole, typeof Source.findHole>>()
assert<Same<Public.TemplateId, Source.TemplateId>>()
assert<Same<Public.TemplateText, Source.TemplateText>>()
assert<Same<Public.Hole, Source.Hole>>()
assert<Same<typeof Public.SIZE, typeof Source.SIZE>>()
assert<Same<typeof Public.TEMPLATE_HOLE, typeof Source.TEMPLATE_HOLE>>()
assert<Same<typeof Public.TEMPLATES, typeof Source.TEMPLATES>>()
assert<Same<typeof Public.defaultText, typeof Source.defaultText>>()
assert<Same<typeof Public.drawTemplate, typeof Source.drawTemplate>>()
