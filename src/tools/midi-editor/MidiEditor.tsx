import { useState } from 'react'
import { FilePlus2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Note } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { DRUMS, NotMidiError, parseMidi, type Song } from '@/lib/midi'
import { MidiPane } from './MidiPane'

interface Opened {
  id: number
  name: string
  song: Song
  tempoChanges: boolean
}
let nextId = 1

export default function MidiEditor() {
  const t = useT()
  const [opened, setOpened] = useState<Opened | null>(null)
  const [error, setError] = useState('')

  async function open(file: File) {
    setError('')
    try {
      const { tempoChanges, ...song } = parseMidi(new Uint8Array(await file.arrayBuffer()))
      if (!song.notes.length) return setError(t('File MIDI ini tidak berisi not.', 'This MIDI file has no notes in it.'))
      setOpened({ id: nextId++, name: file.name.replace(/\.(midi?|kar)$/i, ''), song, tempoChanges })
    } catch (e) {
      setError(
        e instanceof NotMidiError
          ? t('Ini bukan file MIDI. Untuk rekaman (MP3, WAV) pakai tool Audio ke MIDI.', 'This is not a MIDI file. For a recording (MP3, WAV) use the Audio to MIDI tool.')
          : t('File MIDI ini rusak dan tidak bisa dibuka.', "This MIDI file is damaged and can't be opened."),
      )
    }
  }

  if (!opened)
    return (
      <div className="space-y-4">
        <FileDrop accept=".mid,.midi,.kar,audio/midi" label={t('Tarik file MIDI ke sini', 'Drop a MIDI file here')} onFiles={([f]) => void open(f)} />
        <Button variant="outline" onClick={() => setOpened({ id: nextId++, name: t('lagu-baru', 'new-song'), song: { bpm: 120, notes: [], programs: {} }, tempoChanges: false })}>
          <FilePlus2 />
          {t('Mulai dari kosong', 'Start from scratch')}
        </Button>
        {error && <ErrorNote message={error} />}
      </div>
    )

  return (
    <div className="space-y-4">
      <MidiPane
        key={opened.id}
        initial={opened.song}
        name={opened.name}
        extra={
          <Button variant="ghost" className="ml-auto" onClick={() => setOpened(null)}>
            <RotateCcw />
            {t('File lain', 'Another file')}
          </Button>
        }
      />
      <Note>
        {opened.tempoChanges &&
          t('Tempo lagu ini berubah di tengah; yang dipakai hanya tempo pertamanya. ', 'This song changes tempo midway; only its first tempo is used. ')}
        {opened.song.notes.some((n) => n.ch === DRUMS) &&
          t('Not drum bisa diedit dan ikut tersimpan, tapi tidak terdengar saat diputar. ', 'Drum notes can be edited and are saved, but stay silent in playback. ')}
        {t(
          'Yang disimpan: not, tempo, dan instrumen tiap kanal. Pitch bend, pedal, dan kontrol lain tidak ikut. Pemutaran memakai satu suara mirip piano.',
          'Saved: notes, tempo and the instrument of each channel. Pitch bend, pedal and other controllers are not kept. Playback uses one piano-like sound.',
        )}
      </Note>
    </div>
  )
}
