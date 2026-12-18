// Resting energy expenditure:
//  Harris–Benedict, revised by Roza & Shizgal (1984):
//    men   88.362 + 13.397 W + 4.799 H − 5.677 A
//    women 447.593 + 9.247 W + 3.098 H − 4.330 A
//  Mifflin–St Jeor (1990): 10 W + 6.25 H − 5 A + 5 (men) / − 161 (women)
// (W kg, H cm, A years). Total = REE × activity factor × stress factor.

export type Sex = 'm' | 'f'
export const harris = (s: Sex, w: number, h: number, a: number) => (s === 'm' ? 88.362 + 13.397 * w + 4.799 * h - 5.677 * a : 447.593 + 9.247 * w + 3.098 * h - 4.33 * a)
export const mifflin = (s: Sex, w: number, h: number, a: number) => 10 * w + 6.25 * h - 5 * a + (s === 'm' ? 5 : -161)

export const ACTIVITY: { f: number; label: [string, string] }[] = [
  { f: 1.2, label: ['Tirah baring / sangat jarang bergerak', 'Bed rest / sedentary'] },
  { f: 1.375, label: ['Ringan (olahraga 1–3×/minggu)', 'Light (exercise 1–3×/week)'] },
  { f: 1.55, label: ['Sedang (3–5×/minggu)', 'Moderate (3–5×/week)'] },
  { f: 1.725, label: ['Berat (6–7×/minggu)', 'Heavy (6–7×/week)'] },
  { f: 1.9, label: ['Sangat berat (pekerja fisik / atlet)', 'Very heavy (manual labour / athlete)'] },
]
export const STRESS: { f: number; label: [string, string] }[] = [
  { f: 1, label: ['Tidak ada', 'None'] },
  { f: 1.2, label: ['Operasi kecil / infeksi ringan', 'Minor surgery / mild infection'] },
  { f: 1.35, label: ['Trauma / operasi besar', 'Trauma / major surgery'] },
  { f: 1.5, label: ['Sepsis berat', 'Severe sepsis'] },
  { f: 1.8, label: ['Luka bakar luas', 'Major burns'] },
]
