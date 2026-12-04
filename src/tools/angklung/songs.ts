import { midiCipher, cipherText } from '@/lib/not-angka'
import { SONGS } from '@/tools/piano/songs'

/** Built-in practice tunes as not-angka text in do = C (public-domain melodies from the piano tool). */
export const CIPHER_SONGS = SONGS.filter((s) => ['twinkle', 'ode', 'birthday', 'jingle'].includes(s.id)).map((s) => {
  const notes = s.notes.filter((n) => n.track === 0)
  const beat = notes.length > 1 ? Math.min(...notes.slice(1).map((n, i) => n.t - notes[i].t).filter((d) => d > 0)) : 0.6
  // The shortest gap is a half or a whole beat in these tunes; the tempo is in the piano data.
  const unit = beat < 0.45 ? beat * 2 : beat
  const text = notes
    .map((n, i) => {
      const next = notes[i + 1]
      const len = next ? next.t - n.t : n.d / 0.95
      const c = midiCipher(n.midi, 0)
      return cipherText({ ...c, beats: Math.round((len / unit) * 4) / 4 })
    })
    .join(' ')
  return { id: s.id, title: s.title, en: s.en?.title ?? s.title, bpm: Math.round(60 / unit), text }
})
