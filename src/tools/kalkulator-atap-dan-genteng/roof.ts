// Roof geometry shared by the roof-tile and light-steel truss calculators.
// Lengths in metres, angles in degrees. Gable (pelana) and hip (limasan)
// roofs with the same pitch on every face have a true area of plan ÷ cos θ.

export type RoofType = 'pelana' | 'limasan' | 'sandar'

export interface Roof {
  type: RoofType
  length: number
  width: number
  overhang: number
  pitch: number
}

export function roofGeom(r: Roof) {
  const rad = (r.pitch * Math.PI) / 180
  const L = r.length + 2 * r.overhang
  const W = r.width + 2 * r.overhang
  const plan = L * W
  const area = plan / Math.cos(rad)
  const span = r.type === 'sandar' ? r.width : r.width / 2
  const rise = span * Math.tan(rad)
  const rafter = (r.type === 'sandar' ? W : W / 2) / Math.cos(rad)
  const ridge = r.type === 'pelana' ? L : r.type === 'limasan' ? Math.max(0, L - W) : 0
  const hip = r.type === 'limasan' ? Math.sqrt((W / 2) ** 2 * 2 + ((W / 2) * Math.tan(rad)) ** 2) : 0
  const eaves = r.type === 'sandar' ? L : 2 * L + (r.type === 'limasan' ? 2 * W : 0)
  const gableEdge = r.type === 'pelana' ? 4 * rafter : r.type === 'sandar' ? 2 * rafter : 0
  return { plan, area, rise, rafter, ridge, hip, hips: r.type === 'limasan' ? 4 : 0, eaves, gableEdge, L, W }
}

export interface Cover {
  id: string
  name: [string, string]
  perM2: number
  minPitch: number
  rengCm: number
  ridgePerM: number
  unit: [string, string]
}

/** Typical figures; each brand publishes its own, so they stay editable. */
export const COVERS: Cover[] = [
  { id: 'tanah', name: ['Genteng tanah liat (kodok/plentong)', 'Clay tile'], perM2: 25, minPitch: 30, rengCm: 25, ridgePerM: 3, unit: ['buah', 'pcs'] },
  { id: 'beton', name: ['Genteng beton', 'Concrete tile'], perM2: 10, minPitch: 25, rengCm: 33, ridgePerM: 3, unit: ['buah', 'pcs'] },
  { id: 'keramik', name: ['Genteng keramik', 'Glazed ceramic tile'], perM2: 14, minPitch: 30, rengCm: 30, ridgePerM: 3, unit: ['buah', 'pcs'] },
  { id: 'metal', name: ['Genteng metal pasir (lembar)', 'Stone-coated metal (sheet)'], perM2: 2.2, minPitch: 15, rengCm: 37, ridgePerM: 2.5, unit: ['lembar', 'sheets'] },
  { id: 'spandek', name: ['Spandek / zincalume (lebar efektif 0,75 m)', 'Metal sheet (0.75 m cover width)'], perM2: 0, minPitch: 5, rengCm: 100, ridgePerM: 0.6, unit: ['lembar', 'sheets'] },
  { id: 'aspal', name: ['Sirap aspal / bitumen (per m²)', 'Asphalt shingles (per m²)'], perM2: 1, minPitch: 15, rengCm: 0, ridgePerM: 3, unit: ['m²', 'm²'] },
]
