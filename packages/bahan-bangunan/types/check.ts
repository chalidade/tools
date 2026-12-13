// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Room, Source.Room>>()
assert<Same<typeof Public.floorArea, typeof Source.floorArea>>()
assert<Same<typeof Public.wallArea, typeof Source.wallArea>>()
assert<Same<Public.Tiles, Source.Tiles>>()
assert<Same<typeof Public.tiles, typeof Source.tiles>>()
assert<Same<Public.Paint, Source.Paint>>()
assert<Same<typeof Public.paint, typeof Source.paint>>()
assert<Same<Public.Wall, Source.Wall>>()
assert<Same<typeof Public.wall, typeof Source.wall>>()
assert<Same<Public.Plaster, Source.Plaster>>()
assert<Same<typeof Public.plaster, typeof Source.plaster>>()
assert<Same<typeof Public.DATA_AS_OF, typeof Source.DATA_AS_OF>>()
assert<Same<typeof Public.BRICK, typeof Source.BRICK>>()
assert<Same<typeof Public.AAC, typeof Source.AAC>>()
assert<Same<typeof Public.PLASTER, typeof Source.PLASTER>>()
assert<Same<typeof Public.SKIM, typeof Source.SKIM>>()
assert<Same<typeof Public.PAINT_M2_PER_L, typeof Source.PAINT_M2_PER_L>>()
assert<Same<typeof Public.TILE_BED, typeof Source.TILE_BED>>()
assert<Same<typeof Public.DEFAULT_RESERVE, typeof Source.DEFAULT_RESERVE>>()
