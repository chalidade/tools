// Gestational age from ultrasound biometry.
// CRL: Robinson & Fleming, Br J Obstet Gynaecol 1975: GA (days) = 8.052 × √CRL(mm) + 23.73.
// Hadlock FP et al., Radiology 1984;152:497–501 (cm → weeks):
//   BPD 9.54 + 1.482·BPD + 0.1676·BPD²; HC 8.96 + 0.540·HC + 0.0003·HC³;
//   AC 8.14 + 0.753·AC + 0.0036·AC²; FL 10.35 + 2.460·FL + 0.170·FL²;
//   BPD+HC+AC+FL 10.85 + 0.060·HC·FL + 0.6700·BPD + 0.1680·AC.
// Redating thresholds: ACOG Committee Opinion 700 (2017).

export const crlDays = (mm: number) => (mm > 0 ? 8.052 * Math.sqrt(mm) + 23.73 : NaN)
export const HADLOCK = {
  bpd: (c: number) => 9.54 + 1.482 * c + 0.1676 * c * c,
  hc: (c: number) => 8.96 + 0.54 * c + 0.0003 * c ** 3,
  ac: (c: number) => 8.14 + 0.753 * c + 0.0036 * c * c,
  fl: (c: number) => 10.35 + 2.46 * c + 0.17 * c * c,
}
export const composite = (bpd: number, hc: number, ac: number, fl: number) => 10.85 + 0.06 * hc * fl + 0.67 * bpd + 0.168 * ac
/** Valid input ranges (mm) the equations were built on, roughly. */
export const RANGE: Record<'crl' | 'bpd' | 'hc' | 'ac' | 'fl', [number, number]> = { crl: [3, 84], bpd: [15, 100], hc: [55, 360], ac: [50, 400], fl: [10, 80] }

/** Days of difference between LMP and ultrasound dating that call for redating (ACOG CO 700), by GA at scan in days. */
export function redateThreshold(gaDays: number): number {
  if (gaDays < 9 * 7) return 5
  if (gaDays < 14 * 7) return 7
  if (gaDays < 16 * 7) return 7
  if (gaDays < 22 * 7) return 10
  if (gaDays < 28 * 7) return 14
  return 21
}
