// Shoe and clothing size charts. These are common reference charts; real
// sizes differ by brand, so the UI always says to check the brand's chart.

export type ShoeGroup = 'men' | 'women' | 'kids'
export type ShoeSystem = 'eu' | 'us' | 'uk' | 'cm'
/** [EU, US, UK, foot length in cm] */
export type ShoeRow = [string, string, string, number]

export const SHOES: Record<ShoeGroup, ShoeRow[]> = {
  men: [
    ['38.5', '6', '5.5', 24], ['39', '6.5', '6', 24.5], ['40', '7', '6', 25], ['40.5', '7.5', '6.5', 25.5],
    ['41', '8', '7', 26], ['42', '8.5', '7.5', 26.5], ['42.5', '9', '8', 27], ['43', '9.5', '8.5', 27.5],
    ['44', '10', '9', 28], ['44.5', '10.5', '9.5', 28.5], ['45', '11', '10', 29], ['45.5', '11.5', '10.5', 29.5],
    ['46', '12', '11', 30], ['47.5', '13', '12', 31], ['48.5', '14', '13', 32],
  ],
  women: [
    ['35.5', '5', '2.5', 22], ['36', '5.5', '3', 22.5], ['36.5', '6', '3.5', 23], ['37.5', '6.5', '4', 23.5],
    ['38', '7', '4.5', 24], ['38.5', '7.5', '5', 24.5], ['39', '8', '5.5', 25], ['40', '8.5', '6', 25.5],
    ['40.5', '9', '6.5', 26], ['41', '9.5', '7', 26.5], ['42', '10', '7.5', 27], ['42.5', '10.5', '8', 27.5],
    ['43', '11', '8.5', 28],
  ],
  kids: [
    ['20', '4.5C', '4', 12], ['21', '5.5C', '5', 12.5], ['22', '6C', '5.5', 13], ['23', '7C', '6.5', 14],
    ['24', '8C', '7', 14.5], ['25', '8.5C', '8', 15], ['26', '9.5C', '9', 16], ['27', '10C', '9.5', 16.5],
    ['28', '11C', '10.5', 17], ['29', '11.5C', '11', 18], ['30', '12.5C', '12', 18.5], ['31', '13C', '12.5', 19],
    ['32', '1Y', '13.5', 20], ['33', '2Y', '1', 20.5], ['34', '2.5Y', '2', 21], ['35', '3.5Y', '3', 22],
  ],
}

/** The smallest size whose length fits the foot (shoe length ≥ foot length). */
export function shoeForFoot(group: ShoeGroup, footCm: number): number {
  const rows = SHOES[group]
  const i = rows.findIndex((r) => r[3] >= footCm - 0.05)
  return i < 0 ? rows.length - 1 : i
}

export type ClothGroup = 'men' | 'women'
/** Letter size, EU, US, UK, chest/bust cm range, waist cm range. */
export type ClothRow = { size: string; eu: string; us: string; uk: string; chest: [number, number]; waist: [number, number] }

export const CLOTHES: Record<ClothGroup, ClothRow[]> = {
  men: [
    { size: 'XS', eu: '44', us: '34', uk: '34', chest: [86, 91], waist: [71, 76] },
    { size: 'S', eu: '46', us: '36', uk: '36', chest: [91, 96], waist: [76, 81] },
    { size: 'M', eu: '48–50', us: '38–40', uk: '38–40', chest: [96, 101], waist: [81, 86] },
    { size: 'L', eu: '52', us: '42', uk: '42', chest: [101, 106], waist: [86, 94] },
    { size: 'XL', eu: '54', us: '44', uk: '44', chest: [106, 111], waist: [94, 102] },
    { size: 'XXL', eu: '56', us: '46', uk: '46', chest: [111, 116], waist: [102, 110] },
    { size: '3XL', eu: '58', us: '48', uk: '48', chest: [116, 121], waist: [110, 118] },
  ],
  women: [
    { size: 'XS', eu: '34', us: '2', uk: '6', chest: [78, 82], waist: [60, 64] },
    { size: 'S', eu: '36', us: '4', uk: '8', chest: [82, 86], waist: [64, 68] },
    { size: 'M', eu: '38', us: '6', uk: '10', chest: [86, 90], waist: [68, 72] },
    { size: 'L', eu: '40', us: '8', uk: '12', chest: [90, 96], waist: [72, 78] },
    { size: 'XL', eu: '42', us: '10', uk: '14', chest: [96, 102], waist: [78, 84] },
    { size: 'XXL', eu: '44', us: '12', uk: '16', chest: [102, 108], waist: [84, 90] },
    { size: '3XL', eu: '46', us: '14', uk: '18', chest: [108, 114], waist: [90, 96] },
  ],
}

/** The size for a chest (and optional waist) measurement: the larger of the two fits. */
export function clothForBody(group: ClothGroup, chest: number | null, waist: number | null): number | null {
  const rows = CLOTHES[group]
  const fit = (v: number | null, key: 'chest' | 'waist') => {
    if (v === null) return -1
    const i = rows.findIndex((r) => v < r[key][1])
    return i < 0 ? rows.length - 1 : i
  }
  const i = Math.max(fit(chest, 'chest'), fit(waist, 'waist'))
  return i < 0 ? null : i
}
