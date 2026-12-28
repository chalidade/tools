// The headless API. The source lives with the site (src/tools/tabel-tekanan-freon/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  T_MIN,
  T_MAX,
  PRESSURES,
} from '@/tools/tabel-tekanan-freon/data'
export {
  ATM,
  PSI_PER_BAR,
  fromAbs,
  toAbs,
  pressureAt,
  tempAt,
  GASES,
  type Unit,
} from '@/tools/tabel-tekanan-freon/pt'
