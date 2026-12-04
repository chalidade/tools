// The headless API. The source lives with the site (src/tools/timestamp/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  ZONES,
  parseInput,
  relative,
  inZone,
  wallClock,
  fromWallClock,
} from '@/tools/timestamp/time'
