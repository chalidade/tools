import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { mean, parseGrid, parseNumbers, sd } from '@/lib/stats'
import { useT } from '@/lib/i18n'
import { chiSquare, correlation, independent, oneSample, paired, strength, type TResult } from './tests'

type Test = 'one' | 'ind' | 'pair' | 'chi' | 'cor'

const pFmt = (p: number) => (p < 0.001 ? `< ${fmt(0.001, 3)}` : fmt(p, 4))
const pEq = (p: number) => `p ${p < 0.001 ? '' : '= '}${pFmt(p)}`

function Area({ label, value, onChange, rows = 6 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <textarea className={`${inputCls} font-mono text-sm`} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export default function UjiStatistik() {
  const t = useT()
  const [test, setTest] = useState<Test>('ind')
  const [alpha, setAlpha] = useState(0.05)
  const [a, setA] = useState('78 82 75 90 85 88 79 84 91 77 83 86')
  const [b, setB] = useState('72 75 70 80 78 74 69 76 81 73 71 77')
  const [mu, setMu] = useState('75')
  const [grid, setGrid] = useState(t('\tSetuju\tNetral\tTidak\nLaki-laki\t20\t15\t5\nPerempuan\t10\t25\t25', '\tAgree\tNeutral\tDisagree\nMen\t20\t15\t5\nWomen\t10\t25\t25'))

  const x = parseNumbers(a)
  const y = parseNumbers(b)
  const sig = (p: number) => p < alpha

  const desc = (label: string, v: number[]) => (
    <Stat label={label} value={v.length ? fmt(mean(v)) : '—'} sub={v.length ? `n = ${v.length} · SD = ${fmt(sd(v))}` : t('belum ada data', 'no data yet')} />
  )

  const tBlock = (r: TResult | null, h0: [string, string]) => {
    if (!r) return <Note>{t('Butuh minimal 2 angka di tiap kelompok.', 'Needs at least 2 numbers in each group.')}</Note>
    if (Number.isNaN(r.t)) return <Note>{t('Semua nilai sama, jadi t tidak bisa dihitung.', 'All values are the same, so t cannot be calculated.')}</Note>
    const text = sig(r.p)
      ? t(`t(${fmt(r.df)}) = ${fmt(r.t, 3)}, ${pEq(r.p)} (α = ${alpha}): H₀ ditolak, ${h0[0]} berbeda signifikan.`, `t(${fmt(r.df)}) = ${fmt(r.t, 3)}, ${pEq(r.p)} (α = ${alpha}): reject H₀, ${h0[1]} differ significantly.`)
      : t(`t(${fmt(r.df)}) = ${fmt(r.t, 3)}, ${pEq(r.p)} (α = ${alpha}): H₀ diterima, ${h0[0]} tidak berbeda signifikan.`, `t(${fmt(r.df)}) = ${fmt(r.t, 3)}, ${pEq(r.p)} (α = ${alpha}): fail to reject H₀, ${h0[1]} do not differ significantly.`)
    return (
      <>
        <Stats cols={4}>
          <Stat label="t" value={fmt(r.t, 3)} />
          <Stat label="df" value={fmt(r.df, 2)} />
          <Stat label={t('p (dua sisi)', 'p (two-tailed)')} value={pFmt(r.p)} tone={sig(r.p) ? 'good' : undefined} />
          <Stat label="Cohen’s d" value={fmt(r.d, 2)} sub={t('selisih', 'difference') + ' ' + fmt(r.diff, 3)} />
        </Stats>
        <Conclusion text={text} />
      </>
    )
  }

  let body: React.ReactNode = null
  if (test === 'one') {
    body = (
      <>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <Area label={t('Data', 'Data')} value={a} onChange={setA} />
          <Field label={t('Nilai uji (μ₀)', 'Test value (μ₀)')} value={mu} onChange={setMu} />
        </div>
        <Stats cols={2}>{desc(t('Rata-rata data', 'Sample mean'), x)}<Stat label="μ₀" value={mu} /></Stats>
        {tBlock(oneSample(x, Number(mu.replace(',', '.')) || 0), ['rata-rata dan nilai uji', 'the mean and the test value'])}
      </>
    )
  } else if (test === 'ind' || test === 'pair') {
    const r = test === 'ind' ? independent(x, y) : null
    body = (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          <Area label={test === 'pair' ? t('Sebelum (pre-test)', 'Before (pre-test)') : t('Kelompok 1', 'Group 1')} value={a} onChange={setA} />
          <Area label={test === 'pair' ? t('Sesudah (post-test)', 'After (post-test)') : t('Kelompok 2', 'Group 2')} value={b} onChange={setB} />
        </div>
        <Stats cols={2}>
          {desc(test === 'pair' ? t('Sebelum', 'Before') : t('Kelompok 1', 'Group 1'), x)}
          {desc(test === 'pair' ? t('Sesudah', 'After') : t('Kelompok 2', 'Group 2'), y)}
        </Stats>
        {test === 'pair' ? (
          <>
            {x.length !== y.length && <Note>{t('Jumlah data berbeda; hanya pasangan pertama yang dipakai.', 'Counts differ; only the first pairs are used.')}</Note>}
            {tBlock(paired(x, y), ['sebelum dan sesudah', 'before and after'])}
          </>
        ) : r ? (
          <>
            <p className="text-sm">
              {t('Uji Levene (kesamaan varians)', 'Levene’s test (equal variances)')}: F = {fmt(r.levene.f, 3)}, {pEq(r.levene.p)} →{' '}
              <b>{r.levene.p < alpha ? t('varians berbeda, pakai Welch', 'variances differ, use Welch') : t('varians sama, pakai pooled', 'equal variances, use pooled')}</b>
            </p>
            <p className="text-xs font-medium text-muted-foreground">{r.levene.p < alpha ? t('Welch (varians tidak sama)', 'Welch (equal variances not assumed)') : t('Varians sama (pooled)', 'Equal variances assumed (pooled)')}</p>
            {tBlock(r.levene.p < alpha ? r.welch : r.pooled, ['rata-rata kedua kelompok', 'the two group means'])}
            <p className="text-xs text-muted-foreground">
              {r.levene.p < alpha ? t('Varians sama', 'Pooled') : 'Welch'}: t = {fmt((r.levene.p < alpha ? r.pooled : r.welch).t, 3)}, df = {fmt((r.levene.p < alpha ? r.pooled : r.welch).df, 2)}, {pEq((r.levene.p < alpha ? r.pooled : r.welch).p)}
            </p>
          </>
        ) : (
          tBlock(null, ['', ''])
        )}
      </>
    )
  } else if (test === 'chi') {
    const g = parseGrid(grid)
    // first column may be row labels: drop NaN columns
    const rows = g.rows.length ? g.rows : []
    const labelled = grid
      .split(/\r?\n/)
      .filter((l) => l.trim())
      .map((l) => l.split('\t'))
    const hasRowLabels = labelled.length > 1 && labelled.slice(1).every((r) => r[0] !== undefined && !Number.isFinite(Number(r[0].replace(',', '.'))))
    const table = hasRowLabels
      ? labelled.slice(labelled[0].some((c) => c && !Number.isFinite(Number(c))) ? 1 : 0).map((r) => r.slice(1).map((c) => Number(c.replace(',', '.')) || 0))
      : rows.map((r) => r.map((v) => (Number.isFinite(v) ? v : 0)))
    const r = chiSquare(table)
    body = (
      <>
        <Area label={t('Tabel kontingensi (tempel dari Excel; baris & kolom judul boleh)', 'Contingency table (paste from Excel; header row/column allowed)')} value={grid} onChange={setGrid} />
        {r ? (
          <>
            <Stats cols={4}>
              <Stat label="χ²" value={fmt(r.chi, 3)} />
              <Stat label="df" value={r.df} />
              <Stat label="p" value={pFmt(r.p)} tone={sig(r.p) ? 'good' : undefined} />
              <Stat label="Cramér’s V" value={fmt(r.cramer, 3)} sub={`N = ${r.n}`} />
            </Stats>
            {r.yates && <p className="text-xs text-muted-foreground">{t('Koreksi Yates (2×2)', 'Yates correction (2×2)')}: χ² = {fmt(r.yates.chi, 3)}, {pEq(r.yates.p)}</p>}
            {r.smallShare > 0.2 && (
              <Note>{t(`${Math.round(r.smallShare * 100)}% sel punya frekuensi harapan < 5 (batas 20%); hasil kurang dapat dipercaya, pertimbangkan uji Fisher atau gabungkan kategori.`, `${Math.round(r.smallShare * 100)}% of cells have expected counts < 5 (limit 20%); consider Fisher’s exact test or merging categories.`)}</Note>
            )}
            <div className="overflow-x-auto">
              <table className="text-sm tabular-nums">
                <thead className="text-xs text-muted-foreground"><tr><th className="pr-4 text-left font-medium">{t('Teramati (harapan)', 'Observed (expected)')}</th>{r.cs.map((_, j) => <th key={j} className="px-3 text-right font-medium">{j + 1}</th>)}<th className="px-3 text-right font-medium">Σ</th></tr></thead>
                <tbody>
                  {table.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td className="pr-4">{i + 1}</td>
                      {r.cs.map((_, j) => <td key={j} className="px-3 py-1 text-right">{row[j] ?? 0} <span className="text-muted-foreground">({fmt(r.expected[i][j], 1)})</span></td>)}
                      <td className="px-3 text-right font-medium">{r.rs[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Conclusion
              text={sig(r.p)
                ? t(`χ²(${r.df}, N = ${r.n}) = ${fmt(r.chi, 3)}, ${pEq(r.p)} (α = ${alpha}): ada hubungan yang signifikan antara kedua variabel (Cramér’s V = ${fmt(r.cramer, 2)}).`, `χ²(${r.df}, N = ${r.n}) = ${fmt(r.chi, 3)}, ${pEq(r.p)} (α = ${alpha}): the two variables are significantly associated (Cramér’s V = ${fmt(r.cramer, 2)}).`)
                : t(`χ²(${r.df}, N = ${r.n}) = ${fmt(r.chi, 3)}, ${pEq(r.p)} (α = ${alpha}): tidak ada hubungan yang signifikan antara kedua variabel.`, `χ²(${r.df}, N = ${r.n}) = ${fmt(r.chi, 3)}, ${pEq(r.p)} (α = ${alpha}): no significant association between the two variables.`)}
            />
          </>
        ) : (
          <Note>{t('Butuh tabel minimal 2 × 2.', 'Needs at least a 2 × 2 table.')}</Note>
        )}
      </>
    )
  } else {
    const r = correlation(x, y)
    body = (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          <Area label={t('Variabel X', 'Variable X')} value={a} onChange={setA} />
          <Area label={t('Variabel Y', 'Variable Y')} value={b} onChange={setB} />
        </div>
        {r ? (
          <>
            <Stats cols={4}>
              <Stat label="Pearson r" value={fmt(r.pearson.r, 3)} sub={`${pEq(r.pearson.p)}`} tone={sig(r.pearson.p) ? 'good' : undefined} />
              <Stat label="Spearman ρ" value={fmt(r.spearman.r, 3)} sub={`${pEq(r.spearman.p)}`} tone={sig(r.spearman.p) ? 'good' : undefined} />
              <Stat label="R²" value={fmt(r.r2, 3)} sub={`n = ${r.n}`} />
              <Stat label={t('Garis regresi', 'Regression line')} value={<span className="text-base">Y = {fmt(r.intercept, 3)} {r.slope < 0 ? '−' : '+'} {fmt(Math.abs(r.slope), 3)}X</span>} />
            </Stats>
            <Scatter x={x.slice(0, r.n)} y={y.slice(0, r.n)} a={r.intercept} b={r.slope} />
            <Conclusion
              text={t(
                `r = ${fmt(r.pearson.r, 3)} (${strength(r.pearson.r)[0]}, ${r.pearson.r >= 0 ? 'positif' : 'negatif'}), ${pEq(r.pearson.p)} (α = ${alpha}): ${sig(r.pearson.p) ? 'korelasi signifikan.' : 'korelasi tidak signifikan.'}`,
                `r = ${fmt(r.pearson.r, 3)} (${strength(r.pearson.r)[1]}, ${r.pearson.r >= 0 ? 'positive' : 'negative'}), ${pEq(r.pearson.p)} (α = ${alpha}): ${sig(r.pearson.p) ? 'significant correlation.' : 'not significant.'}`,
              )}
            />
          </>
        ) : (
          <Note>{t('Butuh minimal 3 pasang data.', 'Needs at least 3 pairs.')}</Note>
        )}
      </>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Uji', 'Test')}
          value={test}
          onChange={setTest}
          options={[
            { value: 'one', label: t('t satu sampel', 'One-sample t') },
            { value: 'ind', label: t('t dua kelompok', 'Independent t') },
            { value: 'pair', label: t('t berpasangan', 'Paired t') },
            { value: 'chi', label: 'Chi-square' },
            { value: 'cor', label: t('Korelasi', 'Correlation') },
          ]}
        />
        <Segmented label="α" value={alpha} onChange={setAlpha} options={[0.01, 0.05, 0.1].map((v) => ({ value: v, label: String(v) }))} />
      </div>
      {body}
      <Note>
        {t(
          'Tempel angka langsung dari Excel (satu kolom atau dipisah spasi). Semua hitungan berjalan di peramban; nilai p dihitung dari distribusi t dan chi-square, sama dengan SPSS.',
          'Paste numbers straight from Excel (one column or space-separated). Everything runs in the browser; p-values come from the t and chi-square distributions, matching SPSS.',
        )}
      </Note>
    </div>
  )
}

function Conclusion({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border bg-muted/40 p-3 text-sm">
      <p className="flex-1">{text}</p>
      <CopyButton text={text} />
    </div>
  )
}

function Scatter({ x, y, a, b }: { x: number[]; y: number[]; a: number; b: number }) {
  const W = 480
  const H = 260
  const P = 32
  const x0 = Math.min(...x)
  const x1 = Math.max(...x)
  const y0 = Math.min(...y)
  const y1 = Math.max(...y)
  const sx = (v: number) => P + ((v - x0) / (x1 - x0 || 1)) * (W - 2 * P)
  const sy = (v: number) => H - P - ((v - y0) / (y1 - y0 || 1)) * (H - 2 * P)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xl rounded-xl border bg-background">
      <line x1={P} y1={H - P} x2={W - P} y2={H - P} className="stroke-border" />
      <line x1={P} y1={P} x2={P} y2={H - P} className="stroke-border" />
      <line x1={sx(x0)} y1={sy(a + b * x0)} x2={sx(x1)} y2={sy(a + b * x1)} className="stroke-brand-2" strokeWidth={2} />
      {x.map((v, i) => <circle key={i} cx={sx(v)} cy={sy(y[i])} r={4} className="fill-foreground/70" />)}
      <text x={P} y={H - 10} className="fill-muted-foreground text-[10px]">{fmt(x0)}</text>
      <text x={W - P} y={H - 10} textAnchor="end" className="fill-muted-foreground text-[10px]">{fmt(x1)}</text>
      <text x={4} y={P} className="fill-muted-foreground text-[10px]">{fmt(y1)}</text>
    </svg>
  )
}
