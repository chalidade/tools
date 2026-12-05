import type { Params } from './adjust'

export interface Preset {
  id: string
  name: [string, string]
  params: Partial<Params>
}

/** Ready-made looks, all our own recipes (named for the mood, not after any app). */
export const PRESETS: Preset[] = [
  { id: 'film', name: ['Film Klasik', 'Classic Film'], params: { contrast: 18, saturation: -12, warmth: 14, fade: 25, grain: 35, vignette: 20 } },
  { id: 'vintage', name: ['Vintage', 'Vintage'], params: { contrast: -8, saturation: -25, warmth: 30, fade: 45, grain: 30, vignette: 35 } },
  { id: 'hangat', name: ['Hangat', 'Warm'], params: { warmth: 35, brightness: 5, saturation: 8 } },
  { id: 'dingin', name: ['Dingin', 'Cool'], params: { warmth: -35, contrast: 8, saturation: -5 } },
  { id: 'bw', name: ['Hitam Putih', 'Black & White'], params: { saturation: -100, contrast: 12 } },
  { id: 'bw-kontras', name: ['Hitam Putih Tegas', 'Punchy B&W'], params: { saturation: -100, contrast: 55, shadows: -20, grain: 25, vignette: 25 } },
  { id: 'matte', name: ['Matte', 'Matte'], params: { contrast: -12, fade: 60, saturation: -10, shadows: 15 } },
  { id: 'kuliner', name: ['Kuliner', 'Food'], params: { saturation: 28, warmth: 14, contrast: 14, highlights: -10, sharpness: 25 } },
  { id: 'pantai', name: ['Pantai', 'Beach'], params: { saturation: 22, warmth: -8, brightness: 8, contrast: 10, highlights: -12 } },
  { id: 'senja', name: ['Senja', 'Sunset'], params: { warmth: 50, saturation: 18, contrast: 12, shadows: 12, vignette: 20 } },
  { id: 'malam', name: ['Kota Malam', 'City Night'], params: { exposure: 12, shadows: 35, highlights: -25, warmth: -18, saturation: 12, contrast: 18 } },
  { id: 'hutan', name: ['Hutan', 'Forest'], params: { saturation: 15, warmth: -12, contrast: 12, shadows: 20, vignette: 15 } },
  { id: 'potret', name: ['Potret Lembut', 'Soft Portrait'], params: { brightness: 8, contrast: -10, saturation: -6, warmth: 10, highlights: -14, fade: 12 } },
  { id: 'cerah', name: ['Cerah', 'Bright'], params: { exposure: 18, brightness: 6, saturation: 14, shadows: 25, highlights: -10 } },
  { id: 'dramatis', name: ['Dramatis', 'Dramatic'], params: { contrast: 45, saturation: -15, highlights: -25, shadows: -15, sharpness: 40, vignette: 40 } },
  { id: 'pudar', name: ['Pudar', 'Faded'], params: { fade: 70, contrast: -18, saturation: -22, brightness: 6 } },
  { id: 'sinema', name: ['Sinema', 'Cinema'], params: { contrast: 28, saturation: -14, warmth: -16, shadows: -10, fade: 20, vignette: 30 } },
  { id: 'pastel', name: ['Pastel', 'Pastel'], params: { brightness: 14, contrast: -18, saturation: -8, fade: 40, warmth: 6 } },
  { id: 'retro70', name: ['Retro 70-an', 'Seventies'], params: { warmth: 38, saturation: 14, contrast: -6, fade: 35, grain: 40, vignette: 25 } },
  { id: 'jernih', name: ['Tajam Jernih', 'Crisp & Clear'], params: { contrast: 20, sharpness: 70, saturation: 12, highlights: -8, shadows: 10 } },
]
