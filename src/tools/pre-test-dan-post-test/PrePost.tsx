import { useMemo, useState } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { mean } from '@/lib/stats'
import { useT } from '@/lib/i18n'
import { paired } from '../uji-statistik-dasar/tests'

// Training evaluation: per participant pre/post score, gain and Hake's
// normalized gain g = (post − pre) / (max − pre); class g from the means.
// High ≥ 0.7, medium 0.3–0.7, low < 0.3 (Hake 1998). Paired t-test for the
// whole group.

const SAMPLE = `Nama\tPre\tPost
Andi\t55\t80
Budi\t60\t75
Citra\t45\t85
Dewi\t70\t90
Eko\t65\t70
Fajar\t50\t78
Gita\t40\t72
Hana\t75\t95`

const gBand = (g: number): [string, string] => (g >= 0.7 ? ['tinggi', 'high'] : g >= 0.3 ? ['sedang', 'medium'] : ['rendah', 'low'])

export default function PrePost() {
  const t = useT()
  const [s, setS] = useSaved('pre-test-dan-post-test', () => ({ text: SAMPLE, max: '100', pass: '70', title: '' }))
  const [sort, setSort] = useState<'list' | 'gain'>('list')
  const max = num(s.max) || 100
  const pass = num(s.pass)
  const rows = useMemo(
    () =>
      s.text
        .split(/\r?\n/)
        .map((l) => l.split(/\t|;|,(?=\s*\d)/).map((c) => c.trim()))
        .filter((c) => c.length >= 3 && Number.isFinite(Number(c[1].replace(',', '.'))) && Number.isFinite(Number(c[2].replace(',', '.'))) && c[1] !== '')
        .map(([name, a, b]) => {
          const pre = Number(a.replace(',', '.'))
          const post = Number(b.replace(',', '.'))
          return { name, pre, post, gain: post - pre, g: max > pre ? (post - pre) / (max - pre) : 0 }
        }),
    [s.text, max],
  )
  const pre = rows.map((r) => r.pre)
  const post = rows.map((r) => r.post)
  const mPre = mean(pre)
  const mPost = mean(post)
  const gClass = max > mPre ? (mPost - mPre) / (max - mPre) : NaN
  const tt = paired(post, pre)
  const improved = rows.filter((r) => r.post > r.pre).length
  const passPre = rows.filter((r) => r.pre >= pass).length
  const passPost = rows.filter((r) => r.post >= pass).length
  const shown = sort === 'gain' ? [...rows].sort((a, b) => b.g - a.g) : rows

  const excel = () =>
    saveXlsx('pre-post-test.xlsx', [
      {
        name: t('Hasil', 'Results'),
        rows: [
          [t('Nama', 'Name'), 'Pre', 'Post', t('Selisih', 'Gain'), 'N-gain', t('Kategori', 'Category'), t('Lulus post', 'Passed post')],
          ...rows.map((r) => [r.name, r.pre, r.post, r.gain, +r.g.toFixed(3), t(...gBand(r.g)), r.post >= pass ? t('Ya', 'Yes') : t('Tidak', 'No')]),
          [t('Rata-rata', 'Mean'), +mPre.toFixed(2), +mPost.toFixed(2), +(mPost - mPre).toFixed(2), +gClass.toFixed(3), t(...gBand(gClass)), `${passPost}/${rows.length}`],
        ],
      },
    ])

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Nama, skor pre-test, skor post-test (tempel dari Excel)', 'Name, pre-test score, post-test score (paste from Excel)')}
          <textarea className={`${inputCls} font-mono text-sm`} rows={9} value={s.text} onChange={(e) => setS({ ...s, text: e.target.value })} />
        </label>
        <div className="space-y-3">
          <Field label={t('Judul pelatihan', 'Training title')} value={s.title} onChange={(v) => setS({ ...s, title: v })} numeric={false} />
          <Field label={t('Skor maksimal', 'Maximum score')} value={s.max} onChange={(v) => setS({ ...s, max: v })} />
          <Field label={t('Batas lulus', 'Pass mark')} value={s.pass} onChange={(v) => setS({ ...s, pass: v })} />
        </div>
      </div>
      {rows.length ? (
        <>
          <Stats cols={4}>
            <Stat label={t('Rata-rata pre → post', 'Mean pre → post')} value={`${fmt(mPre, 1)} → ${fmt(mPost, 1)}`} sub={`${mPost >= mPre ? '+' : ''}${fmt(mPost - mPre, 1)} (${fmt(((mPost - mPre) / (mPre || 1)) * 100, 0)}%)`} />
            <Stat label="N-gain" value={fmt(gClass, 2)} sub={t(...gBand(gClass))} tone={gClass >= 0.3 ? 'good' : 'bad'} />
            <Stat label={t('Meningkat', 'Improved')} value={`${improved}/${rows.length}`} sub={`${t('lulus', 'passed')} ${passPre} → ${passPost}`} />
            <Stat label={t('Uji t berpasangan', 'Paired t-test')} value={tt ? `p = ${tt.p < 0.001 ? '< 0,001' : fmt(tt.p, 3)}` : '—'} sub={tt ? `t(${tt.df}) = ${fmt(tt.t, 2)} · ${tt.p < 0.05 ? t('signifikan', 'significant') : t('tidak signifikan', 'not significant')}` : undefined} tone={tt && tt.p < 0.05 ? 'good' : undefined} />
          </Stats>
          <div className="flex items-center justify-between">
            <div className="flex gap-1 text-xs">
              {(['list', 'gain'] as const).map((k) => (
                <button key={k} type="button" onClick={() => setSort(k)} className={`rounded-lg border px-2.5 py-1 ${sort === k ? 'bg-muted' : ''}`}>{k === 'list' ? t('Urutan daftar', 'List order') : t('Urut N-gain', 'By N-gain')}</button>
              ))}
            </div>
            <button type="button" onClick={excel} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" /> Excel</button>
          </div>
          <div className="space-y-1.5">
            {shown.map((r, i) => (
              <div key={i} className="grid grid-cols-[8rem_1fr_6rem] items-center gap-3 text-sm">
                <span className="truncate">{r.name}</span>
                <div className="relative h-5 rounded bg-muted">
                  <div className="absolute inset-y-0 left-0 rounded bg-foreground/25" style={{ width: `${Math.min(100, (r.pre / max) * 100)}%` }} />
                  <div className="absolute inset-y-1 left-0 rounded bg-brand-fill" style={{ width: `${Math.min(100, (r.post / max) * 100)}%` }} />
                  {pass > 0 && <div className="absolute inset-y-0 w-px bg-red-500" style={{ left: `${(pass / max) * 100}%` }} />}
                </div>
                <span className="text-right text-xs tabular-nums">{r.pre} → <b>{r.post}</b> · g {fmt(r.g, 2)}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t('Batang abu = pre-test, hijau = post-test, garis merah = batas lulus.', 'Grey bar = pre-test, green = post-test, red line = pass mark.')}</p>
        </>
      ) : (
        <Note>{t('Belum ada baris yang terbaca. Format: nama, pre, post per baris.', 'No rows read yet. Format: name, pre, post per line.')}</Note>
      )}
      <Note>{t('N-gain (Hake, 1998) = (post − pre) ÷ (maksimal − pre): ≥ 0,7 tinggi, 0,3–0,7 sedang, < 0,3 rendah. Uji t berpasangan menguji apakah kenaikan rata-rata bermakna (α = 5%).', 'N-gain (Hake, 1998) = (post − pre) ÷ (max − pre): ≥ 0.7 high, 0.3–0.7 medium, < 0.3 low. The paired t-test checks whether the mean rise is significant (α = 5%).')}</Note>
    </div>
  )
}
