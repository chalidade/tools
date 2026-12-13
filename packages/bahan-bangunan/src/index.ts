// The headless API. The source lives with the site (src/tools/bahan-bangunan/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  floorArea,
  wallArea,
  tiles,
  paint,
  wall,
  plaster,
  type Room,
  type Tiles,
  type Paint,
  type Wall,
  type Plaster,
} from '@/tools/bahan-bangunan/calc'
export {
  DATA_AS_OF,
  BRICK,
  AAC,
  PLASTER,
  SKIM,
  PAINT_M2_PER_L,
  TILE_BED,
  DEFAULT_RESERVE,
} from '@/tools/bahan-bangunan/data'
