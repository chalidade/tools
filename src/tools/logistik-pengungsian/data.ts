// Planning figures per person per day, from the Sphere Handbook (2018) minimum
// standards and BNPB's shelter guidance. They are planning numbers for a
// donation drive, not a substitute for the field assessment of BNPB/BPBD.
// Reference dates were not verified online: check sphere standards.org and bnpb.go.id.

export type Group = 'adult' | 'baby' | 'elder' | 'woman'

export interface Item {
  id: string
  id_: string // Indonesian name
  en: string
  unit: [string, string] // [id, en]
  /** per person per day, by group (missing = 0) */
  daily?: Partial<Record<Group, number>>
  /** once per person (not per day), by group */
  once?: Partial<Record<Group, number>>
  /** per N people (shared), rounded up */
  perPeople?: number
  note?: [string, string]
}

export const SOURCE = 'Sphere Handbook 2018 · BNPB (Perka BNPB 7/2008, 24/2010)'

export const ITEMS: Item[] = [
  { id: 'water', id_: 'Air minum & masak', en: 'Drinking & cooking water', unit: ['liter', 'litres'], daily: { adult: 7.5, elder: 7.5, woman: 7.5, baby: 3 }, note: ['Sphere: 15 L total per orang per hari, termasuk 7,5 L minum, masak, dan cuci tangan; sisanya mandi & cuci.', 'Sphere: 15 L per person per day in total, 7.5 L of it for drinking, cooking and handwashing.'] },
  { id: 'water-hygiene', id_: 'Air kebersihan (mandi, cuci)', en: 'Hygiene water (bathing, laundry)', unit: ['liter', 'litres'], daily: { adult: 7.5, elder: 7.5, woman: 7.5, baby: 2 } },
  { id: 'food', id_: 'Makanan pokok (≈ 2.100 kkal)', en: 'Staple food (≈ 2,100 kcal)', unit: ['porsi', 'meals'], daily: { adult: 3, elder: 3, woman: 3, baby: 0 }, note: ['Sphere: 2.100 kkal per orang per hari.', 'Sphere: 2,100 kcal per person per day.'] },
  { id: 'baby-food', id_: 'MP-ASI / susu bayi', en: 'Infant food / milk', unit: ['porsi', 'servings'], daily: { baby: 5 }, note: ['Utamakan ASI; beri susu formula hanya bila perlu.', 'Breastfeeding first; formula only when needed.'] },
  { id: 'blanket', id_: 'Selimut', en: 'Blankets', unit: ['lembar', 'pcs'], once: { adult: 1, elder: 2, woman: 1, baby: 2 } },
  { id: 'mat', id_: 'Tikar / alas tidur', en: 'Sleeping mats', unit: ['lembar', 'pcs'], once: { adult: 1, elder: 1, woman: 1, baby: 0 } },
  { id: 'soap', id_: 'Sabun mandi', en: 'Soap', unit: ['batang', 'bars'], daily: { adult: 0.04, elder: 0.04, woman: 0.04, baby: 0.02 }, note: ['Sphere: 250 g sabun per orang per bulan.', 'Sphere: 250 g of soap per person per month.'] },
  { id: 'pads', id_: 'Pembalut', en: 'Sanitary pads', unit: ['buah', 'pcs'], daily: { woman: 0.7 }, note: ['Asumsi perempuan usia haid ≈ 5 hari × 3 buah tiap 28 hari (≈ 0,6/hari, dibulatkan).', 'Assumes women of menstruating age ≈ 5 days × 3 pads per 28 days (≈ 0.6/day, rounded up).'] },
  { id: 'diapers', id_: 'Popok bayi', en: 'Baby diapers', unit: ['buah', 'pcs'], daily: { baby: 6 } },
  { id: 'adult-diapers', id_: 'Popok dewasa (lansia)', en: 'Adult diapers (elderly)', unit: ['buah', 'pcs'], daily: { elder: 2 }, note: ['Hanya bagi sebagian lansia; sesuaikan dengan kebutuhan nyata.', 'Only some elderly need them; adjust to real need.'] },
  { id: 'toothpaste', id_: 'Pasta & sikat gigi', en: 'Toothpaste & brush', unit: ['set', 'sets'], once: { adult: 1, elder: 1, woman: 1, baby: 0 } },
  { id: 'mask', id_: 'Masker', en: 'Face masks', unit: ['buah', 'pcs'], daily: { adult: 1, elder: 1, woman: 1, baby: 0 } },
  { id: 'clothes', id_: 'Pakaian ganti', en: 'Clothing sets', unit: ['stel', 'sets'], once: { adult: 2, elder: 2, woman: 2, baby: 3 } },
  { id: 'jerrycan', id_: 'Jeriken air (10–20 L)', en: 'Water containers (10–20 L)', unit: ['buah', 'pcs'], perPeople: 5, note: ['Sphere: 2 wadah 10–20 L per keluarga.', 'Sphere: two 10–20 L containers per household.'] },
  { id: 'toilet', id_: 'Jamban darurat', en: 'Emergency latrines', unit: ['unit', 'units'], perPeople: 20, note: ['Sphere: maksimal 20 orang per jamban.', 'Sphere: at most 20 people per latrine.'] },
  { id: 'kitchen', id_: 'Set dapur umum (panci, kompor)', en: 'Kitchen sets', unit: ['set', 'sets'], perPeople: 5 },
  { id: 'lamp', id_: 'Senter / lampu', en: 'Torches / lamps', unit: ['buah', 'pcs'], perPeople: 5 },
]

export interface Counts {
  adult: number
  baby: number
  elder: number
  woman: number
  days: number
}

export const total = (c: Counts) => c.adult + c.baby + c.elder + c.woman

/** Quantity needed of one item. Women/elder/babies are counted on top of "adult" (a separate head count). */
export function need(it: Item, c: Counts): number {
  if (it.perPeople) return total(c) > 0 ? Math.ceil(total(c) / it.perPeople) : 0
  let sum = 0
  for (const g of ['adult', 'baby', 'elder', 'woman'] as Group[]) {
    const n = c[g]
    if (it.daily?.[g]) sum += n * c.days * (it.daily[g] as number)
    if (it.once?.[g]) sum += n * (it.once[g] as number)
  }
  return Math.ceil(sum - 1e-9)
}
