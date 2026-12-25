// Pure helpers for the calorie log: nutrients for a portion, day totals,
// the daily target and the week summary.
import { bmr } from '../bmi/bmi'
import type { Food } from './foods'

export interface Nutrients {
  kcal: number
  protein: number
  carb: number
  fat: number
}
export const ZERO: Nutrients = { kcal: 0, protein: 0, carb: 0, fat: 0 }

/** One logged line. A custom food keeps its own per-100 g values. */
export interface Log {
  id: string
  /** YYYY-MM-DD */
  day: string
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  foodId: string
  /** Name for custom foods (foodId starts with "custom:"). */
  name?: string
  grams: number
  per100?: Nutrients
}

export const MEALS: { id: Log['meal']; name: [string, string] }[] = [
  { id: 'breakfast', name: ['Sarapan', 'Breakfast'] },
  { id: 'lunch', name: ['Makan siang', 'Lunch'] },
  { id: 'dinner', name: ['Makan malam', 'Dinner'] },
  { id: 'snack', name: ['Camilan', 'Snacks'] },
]

export const scale = (per100: Nutrients, grams: number): Nutrients => {
  const k = grams / 100
  return { kcal: per100.kcal * k, protein: per100.protein * k, carb: per100.carb * k, fat: per100.fat * k }
}
export const add = (a: Nutrients, b: Nutrients): Nutrients => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carb: a.carb + b.carb, fat: a.fat + b.fat })

export function logNutrients(l: Log, foods: Food[]): Nutrients {
  const per = l.per100 ?? foods.find((x) => x.id === l.foodId)
  return per ? scale(per, l.grams) : ZERO
}
export const dayTotal = (logs: Log[], day: string, foods: Food[]) => logs.filter((l) => l.day === day).reduce((s, l) => add(s, logNutrients(l, foods)), ZERO)

export const ACTIVITY = [
  { id: 1.2, name: ['Hampir tidak bergerak (kerja duduk)', 'Sedentary (desk job)'] },
  { id: 1.375, name: ['Ringan (olahraga 1–3×/minggu)', 'Light (exercise 1–3×/week)'] },
  { id: 1.55, name: ['Sedang (3–5×/minggu)', 'Moderate (3–5×/week)'] },
  { id: 1.725, name: ['Berat (6–7×/minggu)', 'Heavy (6–7×/week)'] },
] as const

export type Goal = 'lose' | 'keep' | 'gain'
/** Daily kcal target: BMR × activity, then −500 / +300 for losing / gaining, never under 1200 (women) or 1500 (men). */
export function target(kg: number, cm: number, age: number, male: boolean, activity: number, goal: Goal): number {
  const tdee = bmr(kg, cm, age, male) * activity
  const adj = goal === 'lose' ? -500 : goal === 'gain' ? 300 : 0
  const floor = male ? 1500 : 1200
  return Math.round(Math.max(floor, tdee + adj))
}

/** Last n days (oldest first) with their kcal. */
export function week(logs: Log[], endDay: string, foods: Food[], n = 7): { day: string; kcal: number }[] {
  const [y, m, d] = endDay.split('-').map(Number)
  const out: { day: string; kcal: number }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(y, m - 1, d - i)
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
    out.push({ day: key, kcal: dayTotal(logs, key, foods).kcal })
  }
  return out
}

/** Foods the person logs most, for the favourites row. */
export function favourites(logs: Log[], n = 8): { foodId: string; name?: string; per100?: Nutrients; grams: number; count: number }[] {
  const m = new Map<string, { foodId: string; name?: string; per100?: Nutrients; grams: number; count: number }>()
  for (const l of logs) {
    const k = l.foodId === 'custom' || l.foodId.startsWith('custom:') ? `custom:${l.name}` : l.foodId
    const cur = m.get(k)
    if (cur) {
      cur.count++
      cur.grams = l.grams
    } else m.set(k, { foodId: l.foodId, name: l.name, per100: l.per100, grams: l.grams, count: 1 })
  }
  return [...m.values()].sort((a, b) => b.count - a.count).slice(0, n)
}
