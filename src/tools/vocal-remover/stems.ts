import { tr } from '@/lib/i18n'
import type { Source } from './separate'

export type Stem = Source | 'instrumental'
export type Mode = 'two' | 'four'

/** The parts each mode gives, in the order they are shown; together they make up the song. */
export const MODE_STEMS: Record<Mode, Stem[]> = {
  two: ['vocals', 'instrumental'],
  four: ['vocals', 'drums', 'bass', 'other'],
}

export const stemLabel = (s: Stem) =>
  ({
    instrumental: 'Instrumental',
    vocals: tr('Vokal', 'Vocals'),
    drums: tr('Drum', 'Drums'),
    bass: 'Bass',
    other: tr('Lainnya', 'Other'),
  })[s]

export const stemFile = (s: Stem) =>
  ({
    instrumental: 'instrumental',
    vocals: tr('vokal', 'vocals'),
    drums: tr('drum', 'drums'),
    bass: 'bass',
    other: tr('lainnya', 'other'),
  })[s]
