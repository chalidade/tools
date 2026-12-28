// Safety signs in the five ISO 7010 / SNI families, drawn as SVG: shape and
// colour follow the standard; the pictogram is a generic icon (lucide, ISC),
// not the official ISO artwork.

export type Kind = 'warning' | 'mandatory' | 'prohibition' | 'safe' | 'fire'

export interface SignPreset {
  kind: Kind
  /** Name of the lucide icon. */
  icon: string
  /** Heading and text in Indonesian. */
  id: [string, string]
  /** Heading and text in English. */
  en: [string, string]
}

export const PRESETS: SignPreset[] = [
  { kind: 'mandatory', icon: 'HardHat', id: ['WAJIB', 'Gunakan helm keselamatan'], en: ['MANDATORY', 'Wear a safety helmet'] },
  { kind: 'mandatory', icon: 'Glasses', id: ['WAJIB', 'Gunakan kacamata pelindung'], en: ['MANDATORY', 'Wear eye protection'] },
  { kind: 'mandatory', icon: 'Ear', id: ['WAJIB', 'Gunakan pelindung telinga'], en: ['MANDATORY', 'Wear ear protection'] },
  { kind: 'mandatory', icon: 'Footprints', id: ['WAJIB', 'Gunakan sepatu keselamatan'], en: ['MANDATORY', 'Wear safety footwear'] },
  { kind: 'warning', icon: 'Zap', id: ['AWAS', 'Bahaya listrik tegangan tinggi'], en: ['DANGER', 'High voltage'] },
  { kind: 'warning', icon: 'Flame', id: ['AWAS', 'Bahan mudah terbakar'], en: ['WARNING', 'Flammable material'] },
  { kind: 'warning', icon: 'Forklift', id: ['HATI-HATI', 'Lalu lintas forklift'], en: ['CAUTION', 'Forklift traffic'] },
  { kind: 'warning', icon: 'Skull', id: ['AWAS', 'Bahan beracun'], en: ['DANGER', 'Toxic substance'] },
  { kind: 'prohibition', icon: 'Cigarette', id: ['DILARANG', 'Dilarang merokok'], en: ['PROHIBITED', 'No smoking'] },
  { kind: 'prohibition', icon: 'Flame', id: ['DILARANG', 'Dilarang menyalakan api'], en: ['PROHIBITED', 'No open flames'] },
  { kind: 'prohibition', icon: 'Phone', id: ['DILARANG', 'Dilarang menggunakan HP'], en: ['PROHIBITED', 'No mobile phones'] },
  { kind: 'safe', icon: 'DoorOpen', id: ['JALUR EVAKUASI', 'Pintu darurat'], en: ['EMERGENCY EXIT', 'Exit this way'] },
  { kind: 'safe', icon: 'BriefcaseMedical', id: ['P3K', 'Kotak pertolongan pertama'], en: ['FIRST AID', 'First-aid kit'] },
  { kind: 'safe', icon: 'ShowerHead', id: ['DARURAT', 'Pancuran & pencuci mata'], en: ['EMERGENCY', 'Safety shower & eyewash'] },
  { kind: 'fire', icon: 'FireExtinguisher', id: ['APAR', 'Alat pemadam api ringan'], en: ['FIRE EXTINGUISHER', ''] },
  { kind: 'fire', icon: 'Siren', id: ['ALARM KEBAKARAN', 'Tekan bila terjadi kebakaran'], en: ['FIRE ALARM', 'Press in case of fire'] },
]

export const KIND_COLOR: Record<Kind, { bg: string; fg: string }> = {
  warning: { bg: '#F9A800', fg: '#111' },
  mandatory: { bg: '#24578E', fg: '#fff' },
  prohibition: { bg: '#B71E3F', fg: '#fff' },
  safe: { bg: '#237F52', fg: '#fff' },
  fire: { bg: '#B71E3F', fg: '#fff' },
}

/** Breaks text into at most `max` lines of about `n` characters. */
export function wrapText(s: string, n: number, max = 3): string[] {
  const out: string[] = []
  let cur = ''
  for (const w of s.split(/\s+/).filter(Boolean)) {
    if ((cur + ' ' + w).trim().length > n && cur) {
      out.push(cur)
      cur = w
    } else cur = (cur + ' ' + w).trim()
  }
  if (cur) out.push(cur)
  return out.slice(0, max)
}
