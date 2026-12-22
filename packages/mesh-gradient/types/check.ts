// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.MeshPoint, Source.MeshPoint>>()
assert<Same<Public.MeshOpts, Source.MeshOpts>>()
assert<Same<typeof Public.drawMesh, typeof Source.drawMesh>>()
assert<Same<typeof Public.meshCss, typeof Source.meshCss>>()
assert<Same<typeof Public.randomColors, typeof Source.randomColors>>()
assert<Same<typeof Public.randomPoints, typeof Source.randomPoints>>()
assert<Same<Public.PatternId, Source.PatternId>>()
assert<Same<Public.PatternOpts, Source.PatternOpts>>()
assert<Same<typeof Public.patternTile, typeof Source.patternTile>>()
assert<Same<typeof Public.patternSvg, typeof Source.patternSvg>>()
assert<Same<typeof Public.patternCss, typeof Source.patternCss>>()
