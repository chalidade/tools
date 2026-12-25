import { useMemo, useState } from 'react'
import { Download, Minus, Plus, Printer, Save, Trash2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { chordsOf, parse, toChordPro, transposeChord, type Song } from './sheet'

// Lyrics & chord sheet: type the song with chords in brackets ([G]kata) or on
// a line above the lyric, see it laid out with each chord over its syllable,
// transpose up or down, print in one or two columns, and keep a songbook on
// this device.

const SAMPLE = `{title: Lagu Contoh}
{artist: toowl}
{key: C}

Intro:
C  G  Am  F

Verse 1
[C]Pagi datang [G]pelan-pelan
[Am]Cahaya jatuh di [F]halaman
[C]Kopi hangat [G]di tangan
[F]Hari baru [G]dimulai

Reff:
[F]Langkah kecil [G]tetap [C]berarti
[F]Pelan-pelan [G]sampai [C]juga`

interface Saved {
  id: string
  src: string
}

function Rendered({ song, steps, flats, size }: { song: Song; steps: number; flats: boolean; size: number }) {
  return (
    <div style={{ fontSize: size }} className="space-y-0.5 leading-tight">
      {song.lines.map((l, i) =>
        l.kind === 'blank' ? (
          <div key={i} className="h-3" />
        ) : l.kind === 'section' ? (
          <p key={i} className="pt-2 text-[0.8em] font-semibold uppercase tracking-wide text-muted-foreground">{l.text}</p>
        ) : (
          <div key={i} className="flex flex-wrap items-end">
            {l.pieces.map((p, k) => (
              <span key={k} className="inline-flex flex-col whitespace-pre">
                <b className="pr-1.5 font-mono text-[0.85em] text-brand-2">{p.chord ? transposeChord(p.chord, steps, flats) : '\u00a0'}</b>
                <span>{p.text || '\u00a0'}</span>
              </span>
            ))}
          </div>
        ),
      )}
    </div>
  )
}

function printHtmlOf(song: Song, steps: number, flats: boolean, cols: number, size: number) {
  const body = song.lines
    .map((l) =>
      l.kind === 'blank'
        ? '<div style="height:8px"></div>'
        : l.kind === 'section'
          ? `<p class="s">${escapeHtml(l.text)}</p>`
          : `<div class="l">${l.pieces.map((p) => `<span class="p"><b>${p.chord ? escapeHtml(transposeChord(p.chord, steps, flats)) : '&nbsp;'}</b><span>${escapeHtml(p.text) || '&nbsp;'}</span></span>`).join('')}</div>`,
    )
    .join('')
  const key = song.key ? transposeChord(song.key, steps, flats) : ''
  return `<style>.sheet{columns:${cols};column-gap:28px;font-size:${size}px}.l{display:flex;flex-wrap:wrap;align-items:flex-end;break-inside:avoid;margin:1px 0}.p{display:inline-flex;flex-direction:column;white-space:pre}.p b{font-family:monospace;font-size:.85em;padding-right:5px;color:#0a6b3d}.s{font-weight:700;text-transform:uppercase;font-size:.8em;letter-spacing:.05em;margin:10px 0 2px;color:#555;break-after:avoid}h1{margin:0}</style><h1>${escapeHtml(song.title || 'Lagu')}</h1><p>${escapeHtml([song.artist, key && `Key: ${key}`, song.capo && `Capo ${song.capo}`].filter(Boolean).join(' · '))}</p><div class="sheet">${body}</div>`
}

export default function ChordSheet() {
  const t = useT()
  const [lib, setLib] = useSaved<{ songs: Saved[]; current: string }>('lirik-dan-chord-sheet', () => ({ songs: [], current: SAMPLE }))
  const src = lib.current
  const setSrc = (v: string) => setLib({ ...lib, current: v })
  const [steps, setSteps] = useState(0)
  const [flats, setFlats] = useState(false)
  const [cols, setCols] = useState<1 | 2>(1)
  const [size, setSize] = useState(16)
  const song = useMemo(() => parse(src), [src])
  const chords = chordsOf(song)
  const key = song.key ? transposeChord(song.key, steps, flats) : ''

  const saveSong = () => {
    const title = song.title || src.split('\n')[0].slice(0, 40)
    const existing = lib.songs.find((s) => parse(s.src).title === song.title && song.title)
    const songs = existing ? lib.songs.map((s) => (s.id === existing.id ? { ...s, src } : s)) : [...lib.songs, { id: rowId(), src }]
    setLib({ ...lib, songs: songs.sort((a, b) => (parse(a.src).title || a.src).localeCompare(parse(b.src).title || b.src)) })
    return title
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Lirik & chord — [G]di depan suku kata, atau baris chord di atas lirik. {title: …}, {key: …}, “Reff:” untuk bagian.', 'Lyrics & chords — [G] before the syllable, or a chord line above the lyric. {title: …}, {key: …}, “Chorus:” for sections.')}
          <textarea rows={20} spellCheck={false} className={`${inputCls} font-mono text-sm`} value={src} onChange={(e) => setSrc(e.target.value)} />
        </label>
        <div className="space-y-3 rounded-xl border p-4">
          <div>
            <p className="text-lg font-semibold">{song.title || t('Tanpa judul', 'Untitled')}</p>
            <p className="text-xs text-muted-foreground">{[song.artist, key && `Key ${key}`, song.capo && `Capo ${song.capo}`].filter(Boolean).join(' · ')}</p>
          </div>
          <Rendered song={song} steps={steps} flats={flats} size={size} />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Transpose', 'Transpose')}</p>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setSteps(steps - 1)} aria-label={t('Turun setengah nada', 'Down a semitone')} className="rounded-lg border p-2"><Minus className="size-4" /></button>
            <span className="w-12 text-center font-mono text-sm">{steps > 0 ? `+${steps}` : steps}</span>
            <button type="button" onClick={() => setSteps(steps + 1)} aria-label={t('Naik setengah nada', 'Up a semitone')} className="rounded-lg border p-2"><Plus className="size-4" /></button>
          </div>
        </div>
        <Segmented label={t('Nada kres/mol', 'Sharps/flats')} value={flats ? 'b' : '#'} onChange={(v) => setFlats(v === 'b')} options={[{ value: '#', label: 'C# F#' }, { value: 'b', label: 'Db Gb' }]} />
        <Segmented label={t('Kolom cetak', 'Print columns')} value={cols} onChange={setCols} options={[{ value: 1, label: '1' }, { value: 2, label: '2' }]} />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">{t('Ukuran huruf', 'Text size')}<input type="range" min={12} max={26} value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>
      </div>
      {chords.length > 0 && <p className="text-sm">{t('Chord di lagu ini', 'Chords in this song')}: <span className="font-mono text-brand-2">{chords.map((c) => transposeChord(c, steps, flats)).join('  ')}</span></p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => printHtml(song.title || 'Lagu', printHtmlOf(song, steps, flats, cols, size))} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <button type="button" onClick={() => downloadBlob(new Blob([toChordPro(song, steps, flats)], { type: 'text/plain' }), `${(song.title || 'lagu').replace(/[^\w]+/g, '-')}.cho`)} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />ChordPro (.cho)</button>
        {steps !== 0 && <button type="button" onClick={() => { setSrc(toChordPro(song, steps, flats)); setSteps(0) }} className="h-9 rounded-lg border px-3 text-sm">{t('Terapkan transpose ke teks', 'Apply transpose to the text')}</button>}
        <button type="button" onClick={saveSong} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Save className="size-4" />{t('Simpan ke buku lagu', 'Save to songbook')}</button>
      </div>
      {lib.songs.length > 0 && (
        <ul className="divide-y rounded-xl border text-sm">
          {lib.songs.map((s) => {
            const p = parse(s.src)
            return (
              <li key={s.id} className="flex items-center gap-2 p-2">
                <button type="button" onClick={() => { setSrc(s.src); setSteps(0) }} className="flex-1 text-left">{p.title || s.src.split('\n')[0]}{p.artist && <span className="text-muted-foreground"> · {p.artist}</span>}</button>
                <button type="button" onClick={() => setLib({ ...lib, songs: lib.songs.filter((x) => x.id !== s.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
              </li>
            )
          })}
        </ul>
      )}
      <Note>{t('Tersimpan di perangkat ini. Hargai hak cipta: lirik lagu orang lain untuk dipakai sendiri, bukan untuk diterbitkan ulang.', 'Saved on this device. Respect copyright: other people’s lyrics are for your own use, not for republishing.')}</Note>
    </div>
  )
}
