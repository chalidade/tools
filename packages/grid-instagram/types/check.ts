// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Mode, Source.Mode>>()
assert<Same<Public.TileRatio, Source.TileRatio>>()
assert<Same<typeof Public.TILE_RATIOS, typeof Source.TILE_RATIOS>>()
assert<Same<typeof Public.TILE_WIDTH, typeof Source.TILE_WIDTH>>()
assert<Same<Public.Tile, Source.Tile>>()
assert<Same<Public.Plan, Source.Plan>>()
assert<Same<typeof Public.coverRect, typeof Source.coverRect>>()
assert<Same<typeof Public.planTiles, typeof Source.planTiles>>()
assert<Same<typeof Public.tileName, typeof Source.tileName>>()
