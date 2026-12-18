// Conventional ⇄ SI lab units. factor: SI = conventional × factor.
// Factors from molar masses (glucose 180.16, cholesterol 386.65,
// triglyceride ≈ 885.7 as triolein, creatinine 113.12, uric acid 168.11,
// bilirubin 584.66, urea 60.06, BUN as N₂ 28.01, Ca 40.08, Mg 24.31, P 30.97).

export interface Analyte {
  id: string
  name: [string, string]
  conv: string
  si: string
  factor: number
  /** Reference range in conventional units, adults (typical; labs differ). */
  ref?: string
}

export const ANALYTES: Analyte[] = [
  { id: 'glu', name: ['Glukosa darah', 'Blood glucose'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 18.016, ref: 'GDP 70–99 · GDS < 140 · DM: GDP ≥ 126, GDS ≥ 200' },
  { id: 'chol', name: ['Kolesterol total', 'Total cholesterol'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 38.67, ref: '< 200' },
  { id: 'ldl', name: ['Kolesterol LDL', 'LDL cholesterol'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 38.67, ref: '< 100 (optimal)' },
  { id: 'hdl', name: ['Kolesterol HDL', 'HDL cholesterol'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 38.67, ref: '≥ 40 (L), ≥ 50 (P)' },
  { id: 'tg', name: ['Trigliserida', 'Triglycerides'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 88.57, ref: '< 150' },
  { id: 'cr', name: ['Kreatinin', 'Creatinine'], conv: 'mg/dL', si: 'µmol/L', factor: 88.42, ref: '0,6–1,2 (L) · 0,5–1,1 (P)' },
  { id: 'urea', name: ['Ureum', 'Urea'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 6.006, ref: '15–40' },
  { id: 'bun', name: ['BUN (nitrogen urea)', 'BUN (urea nitrogen)'], conv: 'mg/dL', si: 'mmol/L urea', factor: 1 / 2.801, ref: '7–20' },
  { id: 'ua', name: ['Asam urat', 'Uric acid'], conv: 'mg/dL', si: 'µmol/L', factor: 59.48, ref: '3,4–7,0 (L) · 2,4–6,0 (P)' },
  { id: 'bil', name: ['Bilirubin', 'Bilirubin'], conv: 'mg/dL', si: 'µmol/L', factor: 17.1, ref: 'Total 0,3–1,2' },
  { id: 'ca', name: ['Kalsium', 'Calcium'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 4.008, ref: '8,6–10,3' },
  { id: 'mg', name: ['Magnesium', 'Magnesium'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 2.431, ref: '1,7–2,2' },
  { id: 'p', name: ['Fosfat', 'Phosphate'], conv: 'mg/dL', si: 'mmol/L', factor: 1 / 3.097, ref: '2,5–4,5' },
  { id: 'hb', name: ['Hemoglobin', 'Haemoglobin'], conv: 'g/dL', si: 'g/L', factor: 10, ref: '13–17 (L) · 12–15 (P)' },
  { id: 'alb', name: ['Albumin', 'Albumin'], conv: 'g/dL', si: 'g/L', factor: 10, ref: '3,5–5,0' },
  { id: 'na', name: ['Natrium', 'Sodium'], conv: 'mEq/L', si: 'mmol/L', factor: 1, ref: '135–145' },
  { id: 'k', name: ['Kalium', 'Potassium'], conv: 'mEq/L', si: 'mmol/L', factor: 1, ref: '3,5–5,0' },
]

/** HbA1c: IFCC mmol/mol = (NGSP % − 2.15) × 10.929; estimated average glucose (mg/dL) = 28.7 × A1c − 46.7 (ADAG). */
export const a1cToIfcc = (pct: number) => (pct - 2.15) * 10.929
export const ifccToA1c = (mmol: number) => mmol / 10.929 + 2.15
export const eag = (pct: number) => 28.7 * pct - 46.7
