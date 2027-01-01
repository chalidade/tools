// The two-panel shell of the song tools (vocal remover style): settings on
// the left, listening on the right, one above the other on a phone.

import { useState, type ReactNode } from 'react'
import { FileAudio, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FileDrop } from '@/components/tool/FileDrop'
import { formatDuration, formatSize } from '@/lib/media'
import { tr, useT } from '@/lib/i18n'

export function SongShell({ side, children }: { side: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-3xl border bg-card lg:grid lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-5 p-4 max-lg:border-b sm:p-5 lg:border-r">{side}</div>
      <div className="flex min-w-0 flex-col justify-center gap-4 p-4 sm:p-6">{children}</div>
    </div>
  )
}

export interface OpenSong {
  /** Tells one opened song from the next, so players start afresh. */
  id: number
  file: File
  buffer: AudioBuffer
  /** File name without its extension. */
  name: string
}

const MAX_BYTES = 300 * 1024 * 1024
let nextId = 1

/** Opens and decodes one song at 44.1 kHz. */
export function useSong() {
  const [song, setSong] = useState<OpenSong | null>(null)
  const [opening, setOpening] = useState('')
  const [error, setError] = useState('')
  async function open(file: File) {
    setError('')
    if (file.size > MAX_BYTES) return setError(tr('File terlalu besar — maksimal 300 MB.', 'The file is too big — 300 MB at most.'))
    setOpening(file.name)
    try {
      const buffer = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await file.arrayBuffer())
      setSong({ id: nextId++, file, buffer, name: file.name.replace(/\.[^.]+$/, '') })
    } catch {
      setError(
        tr(
          'Browser ini tidak bisa membaca file itu. Coba MP3, M4A, WAV, OGG, FLAC, atau video MP4.',
          "This browser can't read that file. Try MP3, M4A, WAV, OGG, FLAC or an MP4 video.",
        ),
      )
    } finally {
      setOpening('')
    }
  }
  return { song, opening, error, setError, open, clear: () => setSong(null) }
}

/** The drop zone, or the opened song with a "Change" button. */
export function SongPicker({ song, opening, open, clear, disabled }: Pick<ReturnType<typeof useSong>, 'song' | 'opening' | 'open' | 'clear'> & { disabled?: boolean }) {
  const t = useT()
  if (!song)
    return (
      <FileDrop
        accept="audio/*,video/*,.mp3,.m4a,.flac,.wav,.ogg"
        label={t('Tarik lagu ke sini', 'Drop a song here')}
        busyLabel={opening ? `${t('Membuka', 'Opening')} ${opening}…` : undefined}
        onFiles={([f]) => void open(f)}
      />
    )
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-background p-3">
      <FileAudio className="size-5 shrink-0 text-brand-2" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{song.file.name}</p>
        <p className="text-xs text-muted-foreground">
          {formatDuration(song.buffer.duration)} · {formatSize(song.file.size)}
        </p>
      </div>
      <Button variant="ghost" size="sm" disabled={disabled} onClick={clear}>
        <RotateCcw />
        {t('Ganti', 'Change')}
      </Button>
    </div>
  )
}
