import { tr } from '@/lib/i18n'

// 5×5 risk matrix (likelihood × severity), the layout most Indonesian HIRADC
// forms use (after AS/NZS 4360 / ISO 31000 practice): 1–4 low, 5–9 medium,
// 10–16 high, 20–25 extreme.

export type Level = 'low' | 'medium' | 'high' | 'extreme'

export function level(score: number): Level {
  if (score >= 20) return 'extreme'
  if (score >= 10) return 'high'
  if (score >= 5) return 'medium'
  return 'low'
}

export const LEVEL_COLOR: Record<Level, string> = { low: '#22c55e', medium: '#facc15', high: '#f97316', extreme: '#dc2626' }

export const levelName = (l: Level) =>
  ({ low: tr('Rendah', 'Low'), medium: tr('Sedang', 'Medium'), high: tr('Tinggi', 'High'), extreme: tr('Ekstrem', 'Extreme') })[l]

export const LIKELIHOOD = () => [tr('1 Hampir tidak mungkin', '1 Rare'), tr('2 Jarang', '2 Unlikely'), tr('3 Mungkin', '3 Possible'), tr('4 Sering', '4 Likely'), tr('5 Hampir pasti', '5 Almost certain')]
export const SEVERITY = () => [tr('1 Tidak berarti (tanpa cedera)', '1 Insignificant'), tr('2 Ringan (P3K)', '2 Minor (first aid)'), tr('3 Sedang (perawatan medis)', '3 Moderate (medical)'), tr('4 Berat (hilang hari kerja/cacat)', '4 Major (lost time)'), tr('5 Fatal / bencana', '5 Catastrophic')]

/** Hierarchy of controls, most effective first. */
export const CONTROLS = () =>
  [
    ['elim', tr('Eliminasi', 'Elimination')],
    ['subst', tr('Substitusi', 'Substitution')],
    ['eng', tr('Rekayasa teknik', 'Engineering')],
    ['admin', tr('Administrasi', 'Administrative')],
    ['ppe', tr('APD', 'PPE')],
  ] as const

export type ControlKey = 'elim' | 'subst' | 'eng' | 'admin' | 'ppe'

export interface RiskRow {
  id: string
  step: string
  hazard: string
  consequence: string
  l: number
  s: number
  controls: Record<ControlKey, string>
  l2: number
  s2: number
  pic: string
}
