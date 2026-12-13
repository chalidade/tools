// The headless API. The source lives with the site (src/tools/bbm-kendaraan/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  tripCost,
  vehicleTax,
  type Trip,
  type Tax,
} from '@/tools/bbm-kendaraan/calc'
export {
  FUEL_AS_OF,
  FUELS,
  TAX_AS_OF,
  PRESETS,
  BOBOT,
  SWDKLLJ,
  STNK_NEW,
  TNKB_NEW,
  type VehicleKind,
} from '@/tools/bbm-kendaraan/rates'
