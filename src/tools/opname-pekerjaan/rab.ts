// Read the bill of quantities saved by the RAB tool (rab-sederhana) on this
// device, so progress claims, offers and the S-curve can start from it.

import type { Section } from '@/lib/line-items'
import { itemTotal, sectionTotal } from '@/lib/line-items'

export interface SavedRab {
  project: string
  place: string
  owner: string
  overhead: string
  vat: string
  sections: Section[]
}

export function loadRab(): SavedRab | null {
  try {
    const raw = localStorage.getItem('rab-sederhana')
    if (!raw) return null
    const r = JSON.parse(raw) as SavedRab
    return Array.isArray(r?.sections) && r.sections.some((s) => s.items?.length) ? r : null
  } catch {
    return null
  }
}

/** Every priced item as { name, value }, grouped names prefixed by their section. */
export function rabItems(r: SavedRab) {
  return r.sections.flatMap((s) => s.items.filter((it) => itemTotal(it) > 0).map((it) => ({ section: s.name, name: it.name, value: itemTotal(it) })))
}

export const rabSections = (r: SavedRab) => r.sections.map((s) => ({ name: s.name, value: sectionTotal(s) })).filter((s) => s.value > 0)
