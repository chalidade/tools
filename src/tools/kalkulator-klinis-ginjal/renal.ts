// Kidney function formulas.
// CKD-EPI 2021 creatinine equation without race (Inker et al., NEJM 2021):
//   eGFR = 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^age × 1.012 [female]
//   κ = 0.7 (F) / 0.9 (M); α = −0.241 (F) / −0.302 (M); Scr in mg/dL.
// Cockcroft–Gault (1976): CrCl = (140 − age) × weight / (72 × Scr) × 0.85 [female].
// Ideal body weight (Devine): 50 (M) / 45.5 (F) + 0.9 × (height cm − 152.4).
// Adjusted weight: IBW + 0.4 × (actual − IBW). BSA (Mosteller).

export const UMOL_PER_MGDL = 88.4

export function ckdEpi2021(scrMgDl: number, age: number, female: boolean) {
  if (!(scrMgDl > 0) || !(age > 0)) return NaN
  const k = female ? 0.7 : 0.9, a = female ? -0.241 : -0.302
  const r = scrMgDl / k
  return 142 * Math.min(r, 1) ** a * Math.max(r, 1) ** -1.2 * 0.9938 ** age * (female ? 1.012 : 1)
}
export function cockcroftGault(scrMgDl: number, age: number, kg: number, female: boolean) {
  if (!(scrMgDl > 0) || !(kg > 0) || !(age > 0)) return NaN
  return ((140 - age) * kg) / (72 * scrMgDl) * (female ? 0.85 : 1)
}
export const ibw = (cm: number, female: boolean) => (cm > 0 ? (female ? 45.5 : 50) + 0.9 * (cm - 152.4) : NaN)
export const adjBw = (kg: number, ideal: number) => ideal + 0.4 * (kg - ideal)
export const bsa = (cm: number, kg: number) => (cm > 0 && kg > 0 ? Math.sqrt((cm * kg) / 3600) : NaN)

/** KDIGO 2012 GFR category. */
export function gStage(g: number): { code: string; id: string; en: string; tone: 'good' | 'bad' | undefined } {
  if (!Number.isFinite(g)) return { code: '–', id: '', en: '', tone: undefined }
  if (g >= 90) return { code: 'G1', id: 'normal atau tinggi', en: 'normal or high', tone: 'good' }
  if (g >= 60) return { code: 'G2', id: 'menurun ringan', en: 'mildly decreased', tone: 'good' }
  if (g >= 45) return { code: 'G3a', id: 'menurun ringan–sedang', en: 'mildly to moderately decreased', tone: undefined }
  if (g >= 30) return { code: 'G3b', id: 'menurun sedang–berat', en: 'moderately to severely decreased', tone: 'bad' }
  if (g >= 15) return { code: 'G4', id: 'menurun berat', en: 'severely decreased', tone: 'bad' }
  return { code: 'G5', id: 'gagal ginjal', en: 'kidney failure', tone: 'bad' }
}
