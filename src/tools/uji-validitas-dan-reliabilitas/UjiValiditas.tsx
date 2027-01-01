import { useState } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx } from '@/lib/ledger'
import { parseGrid } from '@/lib/stats'
import { useT } from '@/lib/i18n'
import { alphaLabel, analyse } from './valid'

const SAMPLE = `P1\tP2\tP3\tP4\tP5\tP6
4\t5\t4\t3\t4\t2
3\t4\t3\t3\t2\t4
5\t5\t4\t4\t5\t3
2\t3\t2\t3\t2\t5
4\t4\t5\t3\t4\t3
3\t3\t3\t2\t3\t4
5\t4\t5\t4\t4\t2
2\t2\t3\t2\t1\t3
4\t5\t4\t4\t5\t4
3\t4\t3\t3\t3\t2
4\t4\t4\t3\t4\t5
5\t5\t5\t4\t5\t3`

export default function UjiValiditas() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [alpha, setAlpha] = useState(0.05)
  const g = parseGrid(text)
  const rows = g.rows.filter((r) => r.length && r.every(Number.isFinite))
  const ok = rows.length >= 3 && Math.min(...rows.map((r) => r.length)) >= 2
  const res = ok ? analyse(rows, alpha) : null
  const name = (j: number) => g.head?.[j] ?? `P${j + 1}`

  // A constant item has no correlation: leave those cells empty.
  const cell = (x: number) => (Number.isFinite(x) ? +x.toFixed(3) : null)
  const show = (x: number, digits = 3) => (Number.isFinite(x) ? fmt(x, digits) : '—')

  const excel = () => {
    if (!res) return
    void saveXlsx(`${t('uji-validitas-reliabilitas', 'validity-reliability')}.xlsx`, [
      {
        name: t('Validitas', 'Validity'),
        rows: [[t('Butir', 'Item'), t('Rata-rata', 'Mean'), t('r hitung', 'Item-total r'), t('r tabel', 'Critical r'), t('r terkoreksi', 'Corrected r'), t('Alpha jika dihapus', 'Alpha if deleted'), t('Keterangan', 'Result')],
        ...res.items.map((it, j) => [name(j), cell(it.mean), cell(it.r), cell(res.rTable), cell(it.corrected), cell(it.alphaIfDeleted), it.valid ? t('Valid', 'Valid') : t('Tidak valid', 'Not valid')]),
        ],
      },
      {
        name: t('Reliabilitas', 'Reliability'),
        rows: [
          [t('Ukuran', 'Measure'), t('Nilai', 'Value')],
          [t('Responden', 'Respondents'), res.n],
          [t('Jumlah butir', 'Items'), res.k],
          ["Cronbach's alpha", cell(res.alpha)],
          [t('Alpha butir valid saja', 'Alpha, valid items only'), cell(res.validAlpha)],
        ],
      },
    ])
  }

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Data kuesioner: satu baris per responden, satu kolom per butir (tempel dari Excel, baris judul boleh)', 'Questionnaire data: one row per respondent, one column per item (paste from Excel; header row allowed)')}
        <textarea className={`${inputCls} font-mono text-sm`} rows={9} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <Segmented label={t('Taraf signifikansi', 'Significance level')} value={alpha} onChange={setAlpha} options={[0.01, 0.05].map((v) => ({ value: v, label: `${v * 100}%` }))} />
      {!res ? (
        <Note>{t('Butuh minimal 3 responden dan 2 butir.', 'Needs at least 3 respondents and 2 items.')}</Note>
      ) : (
        <>
          <Stats cols={4}>
            <Stat label={t('Responden × butir', 'Respondents × items')} value={`${res.n} × ${res.k}`} />
            <Stat label={`${t('r tabel', 'Critical r')} (n = ${res.n}, df = ${res.n - 2})`} value={fmt(res.rTable, 3)} sub={t('dua sisi', 'two-tailed')} />
            <Stat label="Cronbach’s α" value={show(res.alpha)} sub={t(...alphaLabel(res.alpha))} tone={res.alpha >= 0.7 ? 'good' : 'bad'} />
            <Stat label={t('Butir valid', 'Valid items')} value={`${res.items.filter((i) => i.valid).length} / ${res.k}`} sub={`α ${t('butir valid', 'valid items')} = ${show(res.validAlpha)}`} />
          </Stats>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="py-1 text-left font-medium">{t('Butir', 'Item')}</th>
                  <th className="py-1 text-right font-medium">{t('Rata-rata', 'Mean')}</th>
                  <th className="py-1 text-right font-medium">{t('r hitung', 'Item-total r')}</th>
                  <th className="py-1 text-right font-medium">{t('r terkoreksi', 'Corrected r')}</th>
                  <th className="py-1 text-right font-medium">{t('α jika dihapus', 'α if deleted')}</th>
                  <th className="py-1 text-right font-medium">{t('Keterangan', 'Result')}</th>
                </tr>
              </thead>
              <tbody>
                {res.items.map((it, j) => (
                  <tr key={j} className="border-t">
                    <td className="py-1.5">{name(j)}</td>
                    <td className="text-right">{fmt(it.mean, 2)}</td>
                    <td className="text-right font-medium">{show(it.r)}</td>
                    <td className="text-right">{show(it.corrected)}</td>
                    <td className={`text-right ${it.alphaIfDeleted > res.alpha ? 'text-amber-500' : ''}`}>{show(it.alphaIfDeleted)}</td>
                    <td className={`text-right font-medium ${it.valid ? 'text-brand-2' : 'text-red-500'}`}>{it.valid ? 'Valid' : t('Tidak valid', 'Not valid')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">
            <FileSpreadsheet className="size-4" /> Excel
          </button>
        </>
      )}
      <Note>
        {t(
          'Butir valid bila r hitung (korelasi butir dengan skor total) lebih besar dari r tabel. Instrumen reliabel bila Cronbach’s alpha ≥ 0,70 (sebagian pedoman memakai 0,60). "α jika dihapus" yang lebih tinggi dari α total (kuning) menandai butir yang melemahkan instrumen.',
          'An item is valid when its r with the total score exceeds the critical r. The instrument is reliable when Cronbach’s alpha ≥ 0.70 (some guides use 0.60). An "α if deleted" above the overall α (amber) marks an item that weakens the scale.',
        )}
      </Note>
    </div>
  )
}
