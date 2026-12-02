// The headless API. The source lives with the site (src/tools/cek-nik/),
// so the tool on toowl.my.id and this package are the same code.

export {
  titleCase,
  parseWilayah,
  loadWilayah,
  cleanNik,
  daysIn,
  parseNik,
  birthCandidates,
  ageOn,
  type NikInfo,
  type Wilayah,
} from '@/tools/cek-nik/nik'
