import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { brailleToText, cellDots, dotsToCell, KEY_DOT, textToBraille, toBrf } from './braille'

const areaCls =
  'w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Cell({ c, big }: { c: string; big?: boolean }) {
  const on = new Set(cellDots(c))
  const size = big ? 56 : 28
  return (
    <svg width={size * 0.6} height={size} viewBox="0 0 12 18" role="img" aria-label={Array.from(on).join('-') || 'blank'}>
      {[1, 2, 3, 4, 5, 6].map((d) => (
        <circle
          key={d}
          cx={d > 3 ? 9 : 3}
          cy={3 + ((d - 1) % 3) * 6}
          r={2}
          className={on.has(d) ? 'fill-foreground' : 'fill-muted-foreground/20'}
        />
      ))}
    </svg>
  )
}

export default function Braille() {
  const t = useT()
  const [mode, setMode] = useState<'toBraille' | 'toText' | 'keys'>('toBraille')
  const [text, setText] = useState('Halo dunia 2026')
  const [braille, setBraille] = useState('')
  const [cells, setCells] = useState('')
  const held = useRef(new Set<number>())
  const pressed = useRef(new Set<number>())
  const [live, setLive] = useState<number[]>([])
  const [busy, setBusy] = useState(false)

  const out = useMemo(() => (mode === 'toBraille' ? textToBraille(text) : mode === 'toText' ? braille : cells), [mode, text, braille, cells])
  const back = useMemo(() => (mode === 'toBraille' ? '' : brailleToText(out)), [mode, out])

  useEffect(() => {
    if (mode !== 'keys') return
    const down = (e: KeyboardEvent) => {
      const d = KEY_DOT[e.key.toLowerCase()]
      if (d) {
        e.preventDefault()
        held.current.add(d); pressed.current.add(d)
        setLive([...pressed.current])
      } else if (e.key === ' ') { e.preventDefault(); setCells((s) => s + '\u2800') }
      else if (e.key === 'Backspace') { e.preventDefault(); setCells((s) => Array.from(s).slice(0, -1).join('')) }
      else if (e.key === 'Enter') { e.preventDefault(); setCells((s) => s + '\n') }
    }
    const up = (e: KeyboardEvent) => {
      const d = KEY_DOT[e.key.toLowerCase()]
      if (!d) return
      held.current.delete(d)
      if (held.current.size === 0 && pressed.current.size) {
        const c = dotsToCell(pressed.current)
        pressed.current = new Set()
        setLive([])
        setCells((s) => s + c)
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [mode])

  function tap(d: number) {
    const s = new Set(live)
    if (s.has(d)) s.delete(d); else s.add(d)
    pressed.current = s
    setLive([...s])
  }
  function commit() {
    if (!pressed.current.size) return
    const c = dotsToCell(pressed.current)
    pressed.current = new Set(); held.current = new Set(); setLive([])
    setCells((s) => s + c)
  }

  async function pdf() {
    setBusy(true)
    try {
      const { brailleToPdf } = await import('./pdf')
      downloadBlob(await brailleToPdf(out), 'braille-titik-timbul.pdf')
    } finally { setBusy(false) }
  }

  const shown = Array.from(out.replace(/\n/g, ''))
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Arah', 'Direction')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'toBraille', label: t('Teks → Braille', 'Text → Braille') },
          { value: 'toText', label: t('Braille → Teks', 'Braille → Text') },
          { value: 'keys', label: t('Ketik 6 tombol', '6-key typing') },
        ]}
      />

      {mode === 'toBraille' && (
        <textarea className={areaCls} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Ketik teks…', 'Type text…')} />
      )}
      {mode === 'toText' && (
        <textarea className={areaCls + ' text-2xl'} rows={4} value={braille} onChange={(e) => setBraille(e.target.value)} placeholder="⠓⠁⠇⠕" />
      )}
      {mode === 'keys' && (
        <div className="space-y-3 rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">
            {t(
              'Tekan S-D-F (titik 3-2-1) dan J-K-L (titik 4-5-6) bersamaan seperti mesin Perkins, lepas untuk memasukkan satu sel. Spasi = jarak, Backspace = hapus, Enter = baris baru. Di layar sentuh: ketuk titik lalu "Masukkan".',
              'Press S-D-F (dots 3-2-1) and J-K-L (dots 4-5-6) together like a Perkins brailler, release to enter one cell. Space = gap, Backspace = delete, Enter = new line. On touch screens: tap dots then "Enter cell".',
            )}
          </p>
          <div className="flex items-center gap-4">
            <div className="grid grid-cols-2 gap-2">
              {[1, 4, 2, 5, 3, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => tap(d)}
                  aria-pressed={live.includes(d)}
                  className={'size-12 rounded-full border text-sm font-medium ' + (live.includes(d) ? 'bg-foreground text-background' : 'bg-muted/50')}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={commit}>{t('Masukkan sel', 'Enter cell')}</Button>
              <Button type="button" variant="outline" onClick={() => setCells((s) => s + '\u2800')}>{t('Spasi', 'Space')}</Button>
              <Button type="button" variant="outline" onClick={() => setCells((s) => Array.from(s).slice(0, -1).join(''))}>{t('Hapus', 'Delete')}</Button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-xl border bg-muted/40 p-4">
        <p className="text-xs font-medium text-muted-foreground">{mode === 'toBraille' ? 'Braille' : t('Teks', 'Text')}</p>
        <p className="min-h-8 whitespace-pre-wrap break-words text-2xl leading-snug">{mode === 'toBraille' ? out : back}</p>
        {mode !== 'toBraille' && cells && mode === 'keys' && <p className="break-all text-2xl">{cells}</p>}
        <div className="flex flex-wrap gap-2">
          <CopyButton text={mode === 'toBraille' ? out : back} variant="outline" label={mode === 'toBraille' ? t('Salin Braille', 'Copy Braille') : t('Salin teks', 'Copy text')} />
          {mode !== 'toBraille' && <CopyButton text={out} variant="outline" label={t('Salin Braille', 'Copy Braille')} />}
          <Button
            type="button"
            variant="outline"
            disabled={!out.trim()}
            onClick={() => downloadBlob(new Blob([toBrf(out)], { type: 'text/plain' }), 'braille.brf')}
          >
            <Download className="size-4" /> BRF
          </Button>
          <Button type="button" variant="outline" disabled={!out.trim() || busy} onClick={pdf}>
            <FileText className="size-4" /> {t('PDF titik timbul', 'Raised-dot PDF')}
          </Button>
        </div>
      </div>

      {shown.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">{t('Pratinjau titik (untuk belajar)', 'Dot preview (for learning)')}</p>
          <div className="flex flex-wrap gap-2 rounded-xl border p-3">
            {shown.slice(0, 120).map((c, i) => <Cell key={i} c={c} big />)}
            {shown.length > 120 && <span className="self-center text-xs text-muted-foreground">+{shown.length - 120}</span>}
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          'Braille tanpa singkatan (Grade 1). Huruf, tanda angka ⠼ dan tanda kapital ⠠ sama untuk Indonesia dan Inggris; tanda baca mengikuti tabel Grade 1 umum dan bisa berbeda dari pedoman resmi Braille Indonesia (Kemendikbud), jadi periksa dulu sebelum dicetak massal. Singkatan Grade 2 belum ada. PDF memakai jarak titik 2,5 mm; cetak 100% di kertas tebal, lalu timbulkan dengan alat atau embosser.',
          'Uncontracted Braille (Grade 1). Letters, the number sign ⠼ and the capital sign ⠠ are the same in Indonesian and English; punctuation follows the common Grade 1 table and may differ from the official Indonesian Braille guidelines (Kemendikbud), so check before large print runs. Grade 2 contractions are not included. The PDF uses 2.5 mm dot spacing; print at 100% on thick paper, then emboss with a tool or embosser.',
        )}
      </p>
    </div>
  )
}
