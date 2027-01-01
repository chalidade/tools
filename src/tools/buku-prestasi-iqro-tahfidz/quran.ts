// Surah names (Indonesian transliteration), verse counts (Hafs, 6,236 in all)
// and where each of the 30 juz begins — enough to turn "An-Naba' 1–40" into
// verses, percentages and finished juz.

/** Surah 1…114, Indonesian transliteration. */
export const SURAH_NAMES: string[] = `Al-Fatihah|Al-Baqarah|Ali 'Imran|An-Nisa'|Al-Ma'idah|Al-An'am|Al-A'raf|Al-Anfal|At-Taubah|Yunus|Hud|Yusuf|Ar-Ra'd|Ibrahim|Al-Hijr|An-Nahl|Al-Isra'|Al-Kahf|Maryam|Taha|Al-Anbiya'|Al-Hajj|Al-Mu'minun|An-Nur|Al-Furqan|Asy-Syu'ara'|An-Naml|Al-Qasas|Al-'Ankabut|Ar-Rum|Luqman|As-Sajdah|Al-Ahzab|Saba'|Fatir|Yasin|As-Saffat|Sad|Az-Zumar|Gafir|Fussilat|Asy-Syura|Az-Zukhruf|Ad-Dukhan|Al-Jasiyah|Al-Ahqaf|Muhammad|Al-Fath|Al-Hujurat|Qaf|Az-Zariyat|At-Tur|An-Najm|Al-Qamar|Ar-Rahman|Al-Waqi'ah|Al-Hadid|Al-Mujadilah|Al-Hasyr|Al-Mumtahanah|As-Saff|Al-Jumu'ah|Al-Munafiqun|At-Tagabun|At-Talaq|At-Tahrim|Al-Mulk|Al-Qalam|Al-Haqqah|Al-Ma'arij|Nuh|Al-Jinn|Al-Muzzammil|Al-Muddassir|Al-Qiyamah|Al-Insan|Al-Mursalat|An-Naba'|An-Nazi'at|'Abasa|At-Takwir|Al-Infitar|Al-Mutaffifin|Al-Insyiqaq|Al-Buruj|At-Tariq|Al-A'la|Al-Gasyiyah|Al-Fajr|Al-Balad|Asy-Syams|Al-Lail|Ad-Duha|Asy-Syarh|At-Tin|Al-'Alaq|Al-Qadr|Al-Bayyinah|Az-Zalzalah|Al-'Adiyat|Al-Qari'ah|At-Takasur|Al-'Asr|Al-Humazah|Al-Fil|Quraisy|Al-Ma'un|Al-Kausar|Al-Kafirun|An-Nasr|Al-Lahab|Al-Ikhlas|Al-Falaq|An-Nas`.split('|')

/** Verses per surah. */
export const AYAT: number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
]
export const TOTAL_AYAT = AYAT.reduce((a, b) => a + b, 0)

/** [surah, ayah] where juz 1…30 begin. */
export const JUZ_START: [number, number][] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 83], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1],
  [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
]

const OFFSET: number[] = []
AYAT.forEach((_, i) => OFFSET.push(i ? OFFSET[i - 1] + AYAT[i - 1] : 0))
/** Global verse index from 0. */
export const verseIndex = (surah: number, ayah: number): number => OFFSET[surah - 1] + ayah - 1
const JUZ_IDX = JUZ_START.map(([s, a]) => verseIndex(s, a))
/** The juz (1–30) a verse is in. */
export const juzOf = (surah: number, ayah: number): number => {
  const v = verseIndex(surah, ayah)
  let j = 0
  while (j + 1 < 30 && JUZ_IDX[j + 1] <= v) j++
  return j + 1
}

/** Progress from [surah, from, to] ranges (overlaps count once): verses, and the share (0–1) of each juz and surah. */
export function memorized(ranges: [number, number, number][]) {
  const bits = new Uint8Array(TOTAL_AYAT)
  for (const [s, a, b] of ranges) {
    if (s < 1 || s > 114) continue
    const lo = Math.max(1, Math.min(a, b))
    const hi = Math.min(AYAT[s - 1], Math.max(a, b))
    for (let v = lo; v <= hi; v++) bits[verseIndex(s, v)] = 1
  }
  const count = bits.reduce((x, y) => x + y, 0)
  const juz = JUZ_IDX.map((start, j) => {
    const end = j + 1 < 30 ? JUZ_IDX[j + 1] : TOTAL_AYAT
    let c = 0
    for (let v = start; v < end; v++) c += bits[v]
    return c / (end - start)
  })
  const surah = AYAT.map((n, i) => {
    let c = 0
    for (let v = OFFSET[i]; v < OFFSET[i] + n; v++) c += bits[v]
    return c / n
  })
  return { count, juz, surah }
}
