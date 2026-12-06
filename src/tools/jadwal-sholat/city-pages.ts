import cityData from './cities.json'

/** The name people search with: "Surakarta (Solo)" → "Solo", "Bandung" → "Bandung". */
export const cityName = (name: string) => /\(([^)]+)\)$/.exec(name)?.[1] ?? name

/** The address of a city's own prayer-times page: jadwal-sholat-bandar-lampung. */
export const citySlug = (name: string) => `jadwal-sholat-${cityName(name).toLowerCase().replace(/\s+/g, '-')}`

/** Every city in the list, as it is named there, with its page's slug. */
export const CITY_PAGES: { name: string; slug: string }[] = (cityData as [string, number, number, number][]).map(([name]) => ({ name, slug: citySlug(name) }))

/** The address of a city's Ramadan timetable page: imsakiyah-bandar-lampung. */
export const imsakiyahSlug = (name: string) => `imsakiyah-${cityName(name).toLowerCase().replace(/\s+/g, '-')}`

export const IMSAKIYAH_PAGES: { name: string; slug: string }[] = CITY_PAGES.map(({ name }) => ({ name, slug: imsakiyahSlug(name) }))
