// Built-in looks, each a set of slider values (so strength can scale them).
// Names are our own; none copies another app's filter names.

import { NEUTRAL, type Settings } from './adjust'

export interface Preset {
  id: string
  name: readonly [string, string]
  s: Partial<Settings>
}

export const PRESETS: Preset[] = [
  { id: 'jernih', name: ['Jernih', 'Clear'], s: { contrast: 12, vibrance: 25, sharpness: 30, shadows: 10 } },
  { id: 'cerah', name: ['Cerah', 'Bright'], s: { exposure: 12, shadows: 20, highlights: -15, vibrance: 15 } },
  { id: 'hangat', name: ['Hangat', 'Warm'], s: { warmth: 35, vibrance: 10, highlights: -5 } },
  { id: 'dingin', name: ['Dingin', 'Cool'], s: { warmth: -30, tint: -5, contrast: 8 } },
  { id: 'senja', name: ['Senja', 'Dusk'], s: { warmth: 45, tint: 10, contrast: 10, highlightHue: 30, highlightTone: 30, shadowHue: 280, shadowTone: 20, vignette: -25 } },
  { id: 'pantai', name: ['Pantai', 'Seaside'], s: { exposure: 10, vibrance: 35, warmth: -8, highlights: -20, shadowHue: 190, shadowTone: 15 } },
  { id: 'kuliner', name: ['Kuliner', 'Food'], s: { warmth: 18, vibrance: 30, contrast: 10, shadows: 15, sharpness: 35 } },
  { id: 'hijau', name: ['Hijau Daun', 'Greenery'], s: { vibrance: 25, tint: -12, contrast: 8, shadows: 10 } },
  { id: 'film', name: ['Film', 'Film'], s: { contrast: 15, fade: 20, warmth: 8, grain: 25, highlightHue: 45, highlightTone: 15, shadowHue: 200, shadowTone: 15 } },
  { id: 'film-tua', name: ['Film Lama', 'Old Film'], s: { saturation: -25, fade: 35, warmth: 25, grain: 45, vignette: -35, contrast: -5 } },
  { id: 'vintage', name: ['Vintage', 'Vintage'], s: { saturation: -20, fade: 30, warmth: 20, highlightHue: 40, highlightTone: 25, shadowHue: 330, shadowTone: 15, vignette: -20 } },
  { id: 'matte', name: ['Matte', 'Matte'], s: { fade: 45, contrast: -10, saturation: -10 } },
  { id: 'kontras', name: ['Kontras Tinggi', 'Punchy'], s: { contrast: 40, saturation: 15, shadows: -10, highlights: 10, vignette: -15 } },
  { id: 'lembut', name: ['Lembut', 'Soft'], s: { contrast: -18, highlights: -20, shadows: 20, fade: 15, saturation: -8 } },
  { id: 'malam', name: ['Kota Malam', 'Night City'], s: { warmth: -20, tint: 15, contrast: 20, shadowHue: 220, shadowTone: 30, highlightHue: 30, highlightTone: 20 } },
  { id: 'pastel', name: ['Pastel', 'Pastel'], s: { exposure: 15, contrast: -20, saturation: -15, fade: 25, tint: 8 } },
  { id: 'emas', name: ['Jam Emas', 'Golden Hour'], s: { warmth: 50, exposure: 5, highlightHue: 40, highlightTone: 30, vignette: -20 } },
  { id: 'hp', name: ['Hitam Putih', 'Black & White'], s: { mono: true, contrast: 20 } },
  { id: 'hp-lembut', name: ['Abu Lembut', 'Soft Mono'], s: { mono: true, fade: 30, contrast: -10, grain: 15 } },
  { id: 'noir', name: ['Noir', 'Noir'], s: { mono: true, contrast: 55, shadows: -20, vignette: -40, grain: 20 } },
  { id: 'sepia', name: ['Sepia', 'Sepia'], s: { mono: true, shadowHue: 30, shadowTone: 40, highlightHue: 40, highlightTone: 30, fade: 15 } },
]

export const presetSettings = (p: Partial<Settings>): Settings => ({ ...NEUTRAL, ...p })
