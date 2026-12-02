// The headless API. The source lives with the site (src/tools/timestamp/),
// so the tool on toowl.my.id and this package are the same code.

export {
  ZONES,
  parseInput,
  relative,
  inZone,
  wallClock,
  fromWallClock,
} from '@/tools/timestamp/time'
