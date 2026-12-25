import { useState } from 'react'
import { Download } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { crossword, sudoku, wordSearch, type Crossword, type Grid, type Level, type WordSearch } from './puzzles'

type Kind = 'sudoku' | 'words' | 'cross'

export default function TekaTeki() {
  const t = useT()
  const [kind, setKind] = useState<Kind>('sudoku')
  const [level, setLevel] = useState<Level>('medium')
  const [text, setText] = useState('')
  const [size, setSize] = useState(12)
  const [su, setSu] = useState<{ puzzle: Grid; solution: Grid } | null>(null)
  const [ws, setWs] = useState<WordSearch | null>(null)
  const [cw, setCw] = useState<Crossword | null>(null)
  const [showSol, setShowSol] = useState(false)
  const [busy, setBusy] = useState(false)

  const lines = text.split('\n').map((s) => s.trim()).filter(Boolean)
  const items = lines.map((l) => {
    const [w, ...c] = l.split(/[:=\t]/)
    return { word: w, clue: c.join(':').trim() || w }
  })

  function make() {
    setShowSol(false)
    if (kind === 'sudoku') setSu(sudoku(level))
    else if (kind === 'words') setWs(wordSearch(lines.map((l) => l.split(/[:=\t]/)[0]), size))
    else setCw(crossword(items))
  }

  async function pdf() {
    setBusy(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ unit: 'mm', format: 'a4' })
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(16)
      if (kind === 'sudoku' && su) {
        const cell = 18
        const x0 = (210 - cell * 9) / 2
        for (const [pi, grid] of [su.puzzle, su.solution].entries()) {
          if (pi) doc.addPage()
          doc.setFontSize(16)
          doc.text(pi ? 'Sudoku — ' + t('Solusi', 'Solution') : 'Sudoku', 105, 20, { align: 'center' })
          doc.setFontSize(18)
          for (let i = 0; i < 81; i++) {
            const x = x0 + (i % 9) * cell
            const y = 30 + Math.floor(i / 9) * cell
            doc.setLineWidth(0.2)
            doc.rect(x, y, cell, cell)
            if (grid[i]) doc.text(String(grid[i]), x + cell / 2, y + cell / 2 + 1, { align: 'center', baseline: 'middle' })
          }
          doc.setLineWidth(0.8)
          for (let k = 0; k <= 3; k++) {
            doc.line(x0 + k * cell * 3, 30, x0 + k * cell * 3, 30 + cell * 9)
            doc.line(x0, 30 + k * cell * 3, x0 + cell * 9, 30 + k * cell * 3)
          }
        }
      } else if (kind === 'words' && ws) {
        const cell = Math.min(14, 170 / ws.size)
        const x0 = (210 - cell * ws.size) / 2
        for (const [pi, grid] of [ws.grid, ws.solved].entries()) {
          if (pi) doc.addPage()
          doc.setFontSize(16)
          doc.text(pi ? t('Cari Kata — Solusi', 'Word Search — Solution') : t('Cari Kata', 'Word Search'), 105, 20, { align: 'center' })
          doc.setFontSize(cell * 1.2)
          grid.forEach((row, r) => row.forEach((ch, c) => { if (ch) doc.text(ch, x0 + c * cell + cell / 2, 32 + r * cell + cell / 2, { align: 'center', baseline: 'middle' }) }))
          doc.setFontSize(11)
          doc.setFont('helvetica', 'normal')
          if (!pi) doc.text(doc.splitTextToSize(ws.placed.join('   '), 180), 15, 40 + ws.size * cell)
          doc.setFont('helvetica', 'bold')
        }
      } else if (kind === 'cross' && cw) {
        const cell = Math.min(10, 180 / Math.max(cw.cols, 1), 150 / Math.max(cw.rows, 1))
        const x0 = 15
        for (const [pi, show] of [false, true].entries()) {
          if (pi) doc.addPage()
          doc.setFontSize(16)
          doc.text(pi ? t('Teka-Teki Silang — Solusi', 'Crossword — Solution') : t('Teka-Teki Silang', 'Crossword'), 105, 15, { align: 'center' })
          cw.cells.forEach((row, r) => row.forEach((ch, c) => {
            if (!ch) return
            doc.rect(x0 + c * cell, 25 + r * cell, cell, cell)
            if (show) { doc.setFontSize(cell * 1.6); doc.text(ch, x0 + c * cell + cell / 2, 25 + r * cell + cell / 2, { align: 'center', baseline: 'middle' }) }
          }))
          doc.setFontSize(6)
          const seen = new Set<number>()
          for (const e of cw.entries) if (!seen.has(e.n)) { seen.add(e.n); doc.text(String(e.n), x0 + e.c * cell + 0.5, 25 + e.r * cell + 2) }
          if (!pi) {
            doc.setFontSize(10)
            doc.setFont('helvetica', 'normal')
            const clue = (a: boolean) => cw.entries.filter((e) => e.across === a).map((e) => `${e.n}. ${e.clue}`)
            let y = 35 + cw.rows * cell
            for (const [title, list] of [[t('Mendatar', 'Across'), clue(true)], [t('Menurun', 'Down'), clue(false)]] as const) {
              doc.setFont('helvetica', 'bold'); doc.text(title, 15, y); y += 5
              doc.setFont('helvetica', 'normal')
              for (const l of list) { const w = doc.splitTextToSize(l, 180); if (y > 280) { doc.addPage(); y = 20 } doc.text(w, 15, y); y += 5 * w.length }
              y += 3
            }
            doc.setFont('helvetica', 'bold')
          }
        }
      }
      downloadBlob(doc.output('blob'), `${kind}.pdf`)
    } finally {
      setBusy(false)
    }
  }

  const has = kind === 'sudoku' ? su : kind === 'words' ? ws : cw
  const needText = kind !== 'sudoku' && lines.length < 3

  return (
    <div className="space-y-6">
      <Segmented label={t('Jenis', 'Type')} value={kind} onChange={setKind} options={[{ value: 'sudoku', label: 'Sudoku' }, { value: 'words', label: t('Cari kata', 'Word search') }, { value: 'cross', label: t('Teka-teki silang', 'Crossword') }]} />
      {kind === 'sudoku' && <Segmented label={t('Tingkat', 'Difficulty')} value={level} onChange={setLevel} options={[{ value: 'easy', label: t('Mudah', 'Easy') }, { value: 'medium', label: t('Sedang', 'Medium') }, { value: 'hard', label: t('Sulit', 'Hard') }]} />}
      {kind !== 'sudoku' && (
        <label className="block max-w-xl space-y-1 text-xs font-medium text-muted-foreground">
          {kind === 'cross' ? t('Kata dan petunjuk, satu per baris: KATA: petunjuk (minimal 3)', 'Word and clue, one per line: WORD: clue (at least 3)') : t('Kata, satu per baris (minimal 3; hanya huruf A–Z)', 'Words, one per line (at least 3; letters A–Z only)')}
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder={kind === 'cross' ? t('rendang: masakan Padang\nsate: ditusuk dan dibakar', 'violin: played with a bow\nlemon: a sour yellow fruit') : t('kucing\ngajah\nkomodo', 'tiger\nelephant\nrabbit')} />
        </label>
      )}
      {kind === 'words' && <Segmented label={t('Ukuran kotak', 'Grid size')} value={size} onChange={setSize} options={[10, 12, 15].map((n) => ({ value: n, label: `${n}×${n}` }))} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={needText} onClick={make} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{t('Buat', 'Generate')}</button>
        {has && <button type="button" disabled={busy} onClick={() => void pdf()} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted"><Download className="size-4" /> {t('Unduh PDF (dengan solusi)', 'Download PDF (with solution)')}</button>}
        {has && <button type="button" onClick={() => setShowSol(!showSol)} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">{showSol ? t('Sembunyikan solusi', 'Hide solution') : t('Lihat solusi', 'Show solution')}</button>}
      </div>

      {kind === 'sudoku' && su && (
        <div className="grid w-full max-w-sm grid-cols-9 border-2 border-foreground">
          {(showSol ? su.solution : su.puzzle).map((v, i) => (
            <span key={i} className={`grid aspect-square place-items-center border text-lg ${i % 9 % 3 === 2 && i % 9 !== 8 ? 'border-r-2 border-r-foreground' : ''} ${Math.floor(i / 9) % 3 === 2 && i < 72 ? 'border-b-2 border-b-foreground' : ''} ${showSol && !su.puzzle[i] ? 'text-brand-2' : ''}`}>{v || ''}</span>
          ))}
        </div>
      )}
      {kind === 'words' && ws && (
        <div className="space-y-2">
          <div className="inline-grid font-mono text-sm" style={{ gridTemplateColumns: `repeat(${ws.size}, minmax(0, 1.6rem))` }}>
            {(showSol ? ws.solved : ws.grid).flat().map((ch, i) => <span key={i} className="grid aspect-square place-items-center">{ch}</span>)}
          </div>
          <p className="text-sm">{ws.placed.join(' · ')}</p>
          {ws.skipped.length > 0 && <p className="text-xs text-destructive">{t('Tidak muat: ', 'Did not fit: ')}{ws.skipped.join(', ')}</p>}
        </div>
      )}
      {kind === 'cross' && cw && (
        <div className="space-y-3">
          {cw.skipped.length > 0 && <p className="text-xs text-destructive">{t('Tidak bisa dipasang (tidak berpotongan): ', 'Could not be placed (no crossing letters): ')}{cw.skipped.join(', ')}</p>}
          <div className="inline-grid" style={{ gridTemplateColumns: `repeat(${cw.cols}, 2rem)` }}>
            {cw.cells.flatMap((row, r) => row.map((ch, c) => {
              const n = cw.entries.find((e) => e.r === r && e.c === c)?.n
              return <span key={`${r}-${c}`} className={`relative grid size-8 place-items-center text-sm ${ch ? 'border bg-background' : ''}`}>{n && <i className="absolute left-0.5 top-0 text-[9px] not-italic text-muted-foreground">{n}</i>}{showSol ? ch : ''}</span>
            }))}
          </div>
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            {[true, false].map((a) => <div key={String(a)}><h3 className="font-medium">{a ? t('Mendatar', 'Across') : t('Menurun', 'Down')}</h3><ul>{cw.entries.filter((e) => e.across === a).map((e) => <li key={e.n + e.word}>{e.n}. {e.clue}</li>)}</ul></div>)}
          </div>
        </div>
      )}
    </div>
  )
}
