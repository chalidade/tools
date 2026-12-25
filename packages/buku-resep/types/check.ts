// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Ingredient, Source.Ingredient>>()
assert<Same<typeof Public.parseIngredient, typeof Source.parseIngredient>>()
assert<Same<typeof Public.parseIngredients, typeof Source.parseIngredients>>()
assert<Same<typeof Public.formatQty, typeof Source.formatQty>>()
assert<Same<typeof Public.scaleIngredient, typeof Source.scaleIngredient>>()
assert<Same<Public.Timer, Source.Timer>>()
assert<Same<typeof Public.detectTimers, typeof Source.detectTimers>>()
assert<Same<Public.Line, Source.Line>>()
assert<Same<typeof Public.mergeShopping, typeof Source.mergeShopping>>()
assert<Same<typeof Public.shoppingText, typeof Source.shoppingText>>()
