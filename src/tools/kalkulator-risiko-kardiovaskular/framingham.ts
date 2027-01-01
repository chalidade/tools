// Framingham general CVD 10-year risk, lipid model (D'Agostino RB et al.,
// Circulation 2008;117:743–53). Risk = 1 − S0^exp(Σβx − mean).
// Lipids in mg/dL, SBP in mmHg, ages 30–74.

interface Coef { age: number; tc: number; hdl: number; sbpU: number; sbpT: number; smoke: number; dm: number; s0: number; mean: number }
const MEN: Coef = { age: 3.06117, tc: 1.1237, hdl: -0.93263, sbpU: 1.93303, sbpT: 1.99881, smoke: 0.65451, dm: 0.57367, s0: 0.88936, mean: 23.9802 }
const WOMEN: Coef = { age: 2.32888, tc: 1.20904, hdl: -0.70833, sbpU: 2.76157, sbpT: 2.82263, smoke: 0.52873, dm: 0.69154, s0: 0.95012, mean: 26.1931 }

export interface In { female: boolean; age: number; tc: number; hdl: number; sbp: number; treated: boolean; smoker: boolean; diabetes: boolean }
const sum = (c: Coef, x: In) => c.age * Math.log(x.age) + c.tc * Math.log(x.tc) + c.hdl * Math.log(x.hdl) + (x.treated ? c.sbpT : c.sbpU) * Math.log(x.sbp) + (x.smoker ? c.smoke : 0) + (x.diabetes ? c.dm : 0)

export function risk(x: In): number {
  if (!(x.age > 0 && x.tc > 0 && x.hdl > 0 && x.sbp > 0)) return NaN
  const c = x.female ? WOMEN : MEN
  return 1 - c.s0 ** Math.exp(sum(c, x) - c.mean)
}

/** Heart (vascular) age: the age at which someone with normal risk factors has the same risk. */
export function heartAge(x: In): number {
  const c = x.female ? WOMEN : MEN
  const r = risk(x)
  if (!Number.isFinite(r)) return NaN
  const target = Math.log(Math.log(1 - r) / Math.log(c.s0)) + c.mean
  const rest = c.tc * Math.log(180) + c.hdl * Math.log(45) + c.sbpU * Math.log(125)
  return Math.exp((target - rest) / c.age)
}
export const MMOL_TO_MGDL = 38.67
