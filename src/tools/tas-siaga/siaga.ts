/**
 * Default contents of a disaster go-bag. Summarised from the general "Tas Siaga Bencana"
 * guidance of BNPB (bnpb.go.id) and common preparedness lists — a summary, not a copy.
 * Each row is [id, group, Indonesian, English, has an expiry date].
 */
export type Group = 'docs' | 'water' | 'med' | 'tools' | 'clothes' | 'care'

export const GROUPS: [Group, string, string][] = [
  ['docs', 'Dokumen & uang', 'Documents & money'],
  ['water', 'Air & makanan', 'Water & food'],
  ['med', 'Obat & P3K', 'Medicine & first aid'],
  ['tools', 'Alat & komunikasi', 'Tools & communication'],
  ['clothes', 'Pakaian & tempat berlindung', 'Clothes & shelter'],
  ['care', 'Kebersihan & kebutuhan khusus', 'Hygiene & special needs'],
]

export const DEFAULTS: [string, Group, string, string, boolean][] = [
  ['kk', 'docs', 'Salinan KTP, KK, akta, ijazah, surat tanah/polis (dalam plastik kedap air)', 'Copies of ID, family card, certificates, deeds/policies (waterproof bag)', false],
  ['uang', 'docs', 'Uang tunai pecahan kecil', 'Cash in small notes', false],
  ['kontak', 'docs', 'Catatan nomor darurat dan kontak keluarga (tertulis)', 'Written emergency numbers and family contacts', false],
  ['air', 'water', 'Air minum (±2 liter per orang per hari, untuk 3 hari)', 'Drinking water (about 2 L per person per day, for 3 days)', true],
  ['makan', 'water', 'Makanan siap santap tahan lama (biskuit, makanan kaleng, energi)', 'Long-life ready-to-eat food (biscuits, canned, energy bars)', true],
  ['pembuka', 'water', 'Pembuka kaleng, sendok-garpu, gelas lipat', 'Can opener, cutlery, folding cup', false],
  ['p3k', 'med', 'Kotak P3K (perban, plester, kasa, antiseptik, gunting)', 'First-aid kit (bandages, plasters, gauze, antiseptic, scissors)', true],
  ['obat', 'med', 'Obat pribadi rutin (cadangan untuk beberapa hari) dan resepnya', 'Your regular medicines (a few days’ spare) and prescriptions', true],
  ['obatumum', 'med', 'Obat demam, diare, alergi, oralit', 'Medicine for fever, diarrhoea, allergy, oral rehydration salts', true],
  ['masker', 'med', 'Masker dan sarung tangan sekali pakai', 'Masks and disposable gloves', true],
  ['senter', 'tools', 'Senter', 'Torch / flashlight', false],
  ['baterai', 'tools', 'Baterai cadangan untuk senter dan radio', 'Spare batteries for torch and radio', true],
  ['radio', 'tools', 'Radio kecil bertenaga baterai atau engkol', 'Small battery or hand-crank radio', false],
  ['powerbank', 'tools', 'Power bank terisi dan kabel pengisi', 'Charged power bank and cable', false],
  ['peluit', 'tools', 'Peluit untuk minta tolong', 'Whistle to call for help', false],
  ['korek', 'tools', 'Korek api/pemantik dalam wadah kedap air, lilin', 'Lighter/matches in a waterproof case, candle', false],
  ['pisau', 'tools', 'Pisau lipat atau alat serbaguna, tali, lakban', 'Folding knife or multitool, rope, duct tape', false],
  ['baju', 'clothes', 'Pakaian ganti, pakaian dalam, kaus kaki', 'Spare clothes, underwear, socks', false],
  ['selimut', 'clothes', 'Selimut atau jas hujan/ponco dan lembar terpal', 'Blanket or rain poncho and a tarp sheet', false],
  ['sepatu', 'clothes', 'Sepatu/sandal tertutup yang kuat', 'Sturdy closed shoes', false],
  ['sabun', 'care', 'Sabun, sikat gigi, pasta gigi, handuk kecil', 'Soap, toothbrush, toothpaste, small towel', false],
  ['hygiene', 'care', 'Tisu basah, pembalut, popok (bila perlu), kantong sampah', 'Wet wipes, sanitary pads, nappies (if needed), rubbish bags', true],
  ['khusus', 'care', 'Kebutuhan khusus: susu/makanan bayi, kacamata cadangan, alat bantu dengar', 'Special needs: baby milk/food, spare glasses, hearing aid batteries', true],
  ['hewan', 'care', 'Makanan dan tali untuk hewan peliharaan (bila ada)', 'Food and leash for pets (if any)', false],
]

export interface Entry {
  id: string
  done: boolean
  /** yyyy-mm-dd, only for items that expire */
  exp: string
  /** set for items the person added; default items use their built-in text */
  name?: string
  group?: Group
}

export type Expiry = 'none' | 'expired' | 'soon' | 'ok'

const DAY = 86_400_000
/** Parses yyyy-mm-dd as local midnight; NaN if it is not a date. */
const parse = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return NaN
  const d = new Date(+m[1], +m[2] - 1, +m[3])
  return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d.getTime() : NaN
}

export const daysLeft = (exp: string, today: Date): number | null => {
  const e = parse(exp)
  if (Number.isNaN(e)) return null
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  return Math.round((e - t0) / DAY)
}

/** "expired" before today, "soon" within `soonDays` days, else "ok"; "none" without a valid date. */
export function expiryState(exp: string, today: Date, soonDays = 30): Expiry {
  const d = daysLeft(exp, today)
  if (d === null) return 'none'
  return d < 0 ? 'expired' : d <= soonDays ? 'soon' : 'ok'
}
