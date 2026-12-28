import { useEffect, useRef, useState } from 'react'
import { FileDown } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { drawSheets, type SheetOpts } from './sheet'

const FIXED = {
  abc: 'A a\nB b\nC c\nD d\nE e\nF f\nG g',
  num: '1 2 3\n4 5 6\n7 8 9\n10',
}

export default function MenebalkanHuruf() {
  const t = useT()
  const PRESETS = { ...FIXED, name: t('Aisyah', 'Emma'), words: t('ibu\nbapak\nbola\nsapi', 'mum\ndad\nball\ncow') }
  const [text, setText] = useState(FIXED.abc)
  const [size, setSize] = useState('14')
  const [repeat, setRepeat] = useState('2')
  const [title, setTitle] = useState(t('Ayo menebalkan huruf', 'Let’s trace the letters'))
  const [showName, setShowName] = useState(true)
  const [font, setFont] = useState<'sans' | 'serif' | 'round'>('sans')
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  const FONTS = { sans: 'Arial, Helvetica, sans-serif', serif: 'Georgia, "Times New Roman", serif', round: '"Comic Sans MS", "Comic Neue", "Chalkboard SE", sans-serif' }
  const opts = (): SheetOpts => ({
    lines: text.split('\n').map((l) => l.trim()).filter(Boolean),
    sizeMm: Math.min(30, Math.max(6, num(size) || 14)),
    repeat: Math.min(10, Math.max(1, Math.floor(num(repeat)) || 1)),
    title,
    showName,
    font: FONTS[font],
    labels: { name: t('Nama', 'Name'), date: t('Tanggal', 'Date') },
  })

  useEffect(() => {
    const el = box.current
    if (!el) return
    const pages = drawSheets(opts())
    el.replaceChildren(...pages.map((p) => Object.assign(p, { className: 'w-full rounded-lg border bg-white shadow-sm' })))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, size, repeat, title, showName, font, t])

  const pdf = async () => {
    setBusy(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ unit: 'mm', format: 'a4' })
      drawSheets(opts()).forEach((c, i) => {
        if (i) doc.addPage()
        doc.addImage(c.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
      })
      downloadBlob(doc.output('blob'), `${t('lembar-menebalkan', 'tracing-sheet')}.pdf`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
              <button key={k} type="button" onClick={() => setText(PRESETS[k])} className="rounded-lg border px-2 py-1 text-xs hover:bg-muted">
                {{ abc: t('Huruf', 'Letters'), num: t('Angka', 'Numbers'), name: t('Nama anak', 'Child’s name'), words: t('Kata', 'Words') }[k]}
              </button>
            ))}
          </div>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Isi (satu baris = satu latihan)', 'Content (one line per exercise)')}
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} className={inputCls} />
          </label>
          <Field numeric={false} label={t('Judul lembar', 'Sheet title')} value={title} onChange={setTitle} />
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Tinggi huruf (mm)', 'Letter height (mm)')} value={size} onChange={setSize} />
            <Field label={t('Ulang tiap baris', 'Rows per line')} value={repeat} onChange={setRepeat} />
          </div>
          <Segmented label={t('Huruf', 'Typeface')} value={font} onChange={setFont} options={[{ value: 'sans', label: 'Sans' }, { value: 'serif', label: 'Serif' }, { value: 'round', label: t('Bulat', 'Rounded') }]} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} className="size-4" />
            {t('Kolom nama & tanggal', 'Name & date line')}
          </label>
          <button type="button" disabled={busy} onClick={() => void pdf()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
            <FileDown className="size-4" /> PDF A4
          </button>
        </div>
        <div ref={box} className="max-h-[80vh] space-y-3 overflow-auto" />
      </div>
      <Note>{t('Huruf 1–3 karakter diulang sepanjang baris; kata dan nama ditulis sekali per baris. Baris pertama tiap latihan berwarna abu-abu sebagai contoh. Huruf "Bulat" memakai font yang ada di perangkatmu.', 'Items of 1–3 characters repeat along the row; words and names appear once per row. The first row of each exercise is shaded as a model. "Rounded" uses a font on your device.')}</Note>
    </div>
  )
}
