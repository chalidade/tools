// Land-area units used in Indonesia. The local ones differ from region to
// region; these are the most common values (tumbak/bata/ru ≈ 14 m² in West
// and Central Java, bau ≈ 7,096 m², rante 400 m² in North Sumatra).

export interface Unit {
  id: string
  name: [string, string]
  m2: number
  note?: [string, string]
}

export const UNITS: Unit[] = [
  { id: 'm2', name: ['Meter persegi (m²)', 'Square metre (m²)'], m2: 1 },
  { id: 'are', name: ['Are', 'Are'], m2: 100 },
  { id: 'ha', name: ['Hektare (ha)', 'Hectare (ha)'], m2: 10_000 },
  { id: 'tumbak', name: ['Tumbak', 'Tumbak'], m2: 14, note: ['Jawa Barat (Sunda)', 'West Java'] },
  { id: 'bata', name: ['Bata', 'Bata'], m2: 14, note: ['Jawa Tengah, DIY', 'Central Java'] },
  { id: 'ru', name: ['Ru / rhu', 'Ru'], m2: 14, note: ['Jawa Tengah & Timur', 'Central & East Java'] },
  { id: 'bau', name: ['Bau / bahu', 'Bau'], m2: 7_096, note: ['Jawa, ± 500 ru', 'Java, ≈ 500 ru'] },
  { id: 'rante', name: ['Rante', 'Rante'], m2: 400, note: ['Sumatera Utara', 'North Sumatra'] },
  { id: 'km2', name: ['Kilometer persegi', 'Square kilometre'], m2: 1_000_000 },
  { id: 'acre', name: ['Acre', 'Acre'], m2: 4_046.856 },
]

export const toM2 = (value: number, unit: string) => value * (UNITS.find((u) => u.id === unit)?.m2 ?? 1)
export const fromM2 = (m2: number, unit: string) => m2 / (UNITS.find((u) => u.id === unit)?.m2 ?? 1)
