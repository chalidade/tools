// Fluid balance as Indonesian nursing teaching uses it:
//  IWL adult  = 15 mL/kg/24 h; with fever + 200 mL per °C above 36.8 °C (per 24 h)
//  IWL child  = (30 − age in years) mL/kg/24 h
//  Metabolic water: adult 5 mL/kg/24 h; children by age (8 mL/kg under 5,
//  8.5 at 5–7, 6.5 at 7–11, 5.5 at 12–14) — prorated to the period.

export function iwl(kg: number, ageYears: number, temp: number, hours: number) {
  const base = ageYears < 15 ? Math.max(0, 30 - ageYears) * kg : 15 * kg
  const fever = temp > 36.8 ? 200 * (temp - 36.8) : 0
  return ((base + fever) * hours) / 24
}

export function metabolic(kg: number, ageYears: number, hours: number) {
  const perKg = ageYears >= 15 ? 5 : ageYears < 5 ? 8 : ageYears < 7 ? 8.5 : ageYears < 12 ? 6.5 : 5.5
  return (perKg * kg * hours) / 24
}
