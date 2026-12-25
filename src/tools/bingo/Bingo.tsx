import { useState } from 'react'
import { Download, Dices, RotateCcw } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { ballLabel, cards, FREE } from './bingo'

export default function Bingo() {
  const t = useT()
  const [kind, setKind] = useState<'num' | 'words'>('num')
  const [wordsText, setWordsText] = useState('')
  const [count, setCount] = useState(8)
  const [preview, setPreview] = useState<string[][][]>([])
  const [called, setCalled] = useState<number[]>([])
  const words = wordsText.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean)
  const needWords = kind === 'words' && words.length < 24
  const [busy, setBusy] = useState(false)

  const make = () => setPreview(cards(Math.min(count, 4), kind === 'words' ? words : null))

  async function pdf() {
    setBusy(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ unit: 'mm', format: 'a4' })
      const all = cards(count, kind === 'words' ? words : null)
      all.forEach((card, n) => {
        if (n % 2 === 0 && n > 0) doc.addPage()
        // Two cards must fit in 297 mm: 12 mm header + 5 cells + 5 mm number each.
        const y0 = n % 2 === 0 ? 8 : 153
        const cell = 24
        const x0 = (210 - cell * 5) / 2
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(24)
        if (kind === 'num') 'BINGO'.split('').forEach((l, c) => doc.text(l, x0 + cell * c + cell / 2, y0 + 8, { align: 'center' }))
        doc.setFontSize(kind === 'num' ? 20 : 9)
        card.forEach((row, r) => row.forEach((v, c) => {
          const x = x0 + c * cell
          const y = y0 + 12 + r * cell
          doc.rect(x, y, cell, cell)
          const label = v === FREE ? 'FREE' : v
          const lines: string[] = doc.splitTextToSize(label, cell - 4)
          // The baseline option centres the first line only: move the block up by half its extra lines.
          const up = ((lines.length - 1) * doc.getLineHeight()) / doc.internal.scaleFactor / 2
          doc.text(lines, x + cell / 2, y + cell / 2 - up, { align: 'center', baseline: 'middle' })
        }))
        doc.setFontSize(8)
        doc.setFont('helvetica', 'normal')
        doc.text(`#${n + 1}`, x0, y0 + 12 + cell * 5 + 5)
      })
      downloadBlob(doc.output('blob'), 'bingo.pdf')
    } finally {
      setBusy(false)
    }
  }

  const left = Array.from({ length: 75 }, (_, i) => i + 1).filter((n) => !called.includes(n))
  const last = called[called.length - 1]

  return (
    <div className="space-y-6">
      <Segmented label={t('Isi kartu', 'Card content')} value={kind} onChange={(v) => { setKind(v); setPreview([]) }} options={[{ value: 'num', label: t('Angka 1–75', 'Numbers 1–75') }, { value: 'words', label: t('Kata sendiri', 'Own words') }]} />
      {kind === 'words' && (
        <label className="block max-w-xl space-y-1 text-xs font-medium text-muted-foreground">
          {t('Kata atau kalimat (satu per baris, minimal 24)', 'Words or phrases (one per line, at least 24)')} — {words.length}
          <textarea value={wordsText} onChange={(e) => setWordsText(e.target.value)} rows={6} className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
      )}
      <label className="block text-xs font-medium text-muted-foreground">
        {t('Jumlah kartu (2 per halaman A4)', 'Number of cards (2 per A4 page)')}
        <input type="number" min={1} max={200} value={count} onChange={(e) => setCount(Math.min(200, Math.max(1, +e.target.value || 1)))} className="ml-2 w-20 rounded-lg border bg-background px-2 py-1 text-base text-foreground" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={needWords} onClick={make} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50">{t('Lihat contoh', 'Preview')}</button>
        <button type="button" disabled={needWords || busy} onClick={() => void pdf()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"><Download className="size-4" /> {t('Unduh PDF', 'Download PDF')}</button>
      </div>
      {preview.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {preview.map((card, n) => (
            <table key={n} className="w-full table-fixed border-collapse text-center text-sm">
              {kind === 'num' && <thead><tr>{'BINGO'.split('').map((l) => <th key={l} className="p-1">{l}</th>)}</tr></thead>}
              <tbody>{card.map((row, r) => <tr key={r}>{row.map((v, c) => <td key={c} className="h-12 border p-1 align-middle">{v === FREE ? '★' : v}</td>)}</tr>)}</tbody>
            </table>
          ))}
        </div>
      )}

      {kind === 'num' && (
        <section className="space-y-3 rounded-xl border p-4">
          <h2 className="text-sm font-medium">{t('Pemanggil bingo', 'Bingo caller')}</h2>
          <p className="min-h-14 text-5xl font-bold" aria-live="polite">{last ? ballLabel(last) : '—'}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!left.length} onClick={() => setCalled([...called, left[randomInt(left.length)]])} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"><Dices className="size-4" /> {t('Panggil angka', 'Call a number')}</button>
            <button type="button" onClick={() => setCalled([])} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted"><RotateCcw className="size-4" /> {t('Ulang', 'Reset')}</button>
          </div>
          <p className="text-xs text-muted-foreground">{called.length}/75 · {[...called].sort((a, b) => a - b).map(ballLabel).join(' ')}</p>
        </section>
      )}
    </div>
  )
}
