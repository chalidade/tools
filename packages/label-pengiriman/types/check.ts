// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Recipient, Source.Recipient>>()
assert<Same<Public.Sender, Source.Sender>>()
assert<Same<Public.Layout, Source.Layout>>()
assert<Same<typeof Public.LAYOUTS, typeof Source.LAYOUTS>>()
assert<Same<typeof Public.MM, typeof Source.MM>>()
assert<Same<typeof Public.labelSize, typeof Source.labelSize>>()
assert<Same<typeof Public.paginate, typeof Source.paginate>>()
assert<Same<typeof Public.parseRecipients, typeof Source.parseRecipients>>()
assert<Same<typeof Public.buildLabels, typeof Source.buildLabels>>()
