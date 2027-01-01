import { elements, type Element } from '@/lib/elements'

// Where an element sits in the table, and the lookups the tool offers.

const AB = ['IA', 'IIA', 'IIIB', 'IVB', 'VB', 'VIB', 'VIIB', 'VIIIB', 'VIIIB', 'VIIIB', 'IB', 'IIB', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA']

/** Period 1–7 (the two rows below the table belong to 6 and 7). */
export const periodOf = (e: Element): number => (e.y === 9 ? 6 : e.y === 10 ? 7 : e.y)
/** IUPAC group 1–18; 3 for lanthanides and actinides. */
export const groupOf = (e: Element): number => (e.y >= 9 ? 3 : e.x)
/** The older A/B name of a group: 17 → "VIIA". */
export const groupName = (group: number): string => AB[group - 1]
export const blockOf = (e: Element): 's' | 'p' | 'd' | 'f' => (e.y >= 9 ? 'f' : e.x <= 2 || e.z === 2 ? 's' : e.x <= 12 ? 'd' : 'p')
/** Electrons in the outermost shell. */
export const outerElectrons = (e: Element): number => e.shells[e.shells.length - 1]
/** True when `mass` is the mass number of the longest-lived isotope, because there is no standard atomic weight. */
export const isMassNumber = (e: Element): boolean => e.z === 43 || e.z === 61 || (e.z >= 84 && e.z <= 89) || e.z >= 93

/** By symbol or atomic number, else the first whose Indonesian or English name starts with `q`. */
export function findElement(q: string): Element | undefined {
  const s = q.trim().toLowerCase()
  if (!s) return undefined
  return elements.find((e) => e.symbol.toLowerCase() === s || String(e.z) === s) ?? elements.find((e) => e.name.some((n) => n.toLowerCase().startsWith(s)))
}
