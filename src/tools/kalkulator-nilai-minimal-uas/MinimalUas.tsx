import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { DEFAULT_SCALE } from '@/tools/rekap-nilai-kuliah/grade'

// "What do I need on the final?": components with weights and the scores
// already known; the one left blank (usually UAS) is solved for the target
// final score, and a table shows the score needed for every letter grade.

interface Comp { id: string; name: string; weight: string; score: string }
interface S { comps: Comp[]; target: string; max: string }

export default function MinimalUas() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-nilai-minimal-uas', () => ({ target: '80', max: '100', comps: [['Kehadiran', '10', '100'], ['Tugas', '20', '85'], ['Kuis', '10', '70'], ['UTS', '25', '68'], ['UAS', '35', '']].map(([name, weight, score]) => ({ id: rowId(), name, weight, score })) }))
  const num = (x: string) => Number(x.replace(',', '.'))
  const w = (c: Comp) => Math.max(0, num(c.weight) || 0)
  const tw = s.comps.reduce((a, c) => a + w(c), 0)
  const unknown = s.comps.filter((c) => c.score.trim() === '' && w(c) > 0)
  const known = s.comps.filter((c) => c.score.trim() !== '' && Number.isFinite(num(c.score)))
  const sumKnown = known.reduce((a, c) => a + w(c) * num(c.score), 0)
  const wu = unknown.reduce((a, c) => a + w(c), 0)
  const max = num(s.max) || 100
  const need = (target: number) => (wu ? (target * tw - sumKnown) / wu : NaN)
  const target = num(s.target)
  const req = need(target)
  const now = tw ? sumKnown / tw : NaN
  const status = (r: number) => (!Number.isFinite(r) ? ['–', undefined] : r <= 0 ? [t('Sudah aman', 'Already safe'), 'good'] : r > max ? [t('Tidak mungkin', 'Not reachable'), 'bad'] : [fmt(Math.ceil(r * 100 - 1e-6) / 100, 2), r > max * 0.85 ? 'bad' : 'good'])
  const [label, tone] = status(req)
  const upd = (id: string, p: Partial<Comp>) => setS({ ...s, comps: s.comps.map((c) => (c.id === id ? { ...c, ...p } : c)) })

  return (
    <div className="space-y-5">
      <div className="space-y-2">{s.comps.map((c) => (
        <div key={c.id} className="flex flex-wrap items-center gap-2">
          <input className={`${inputCls} min-w-0 flex-1 basis-36`} value={c.name} onChange={(e) => upd(c.id, { name: e.target.value })} aria-label={t('Komponen', 'Component')} />
          <label className="flex items-center gap-1 text-xs">{t('bobot', 'weight')}<input className={`${inputCls} w-16 max-w-16`} inputMode="decimal" value={c.weight} onChange={(e) => upd(c.id, { weight: e.target.value })} />%</label>
          <label className="flex items-center gap-1 text-xs">{t('nilai', 'score')}<input className={`${inputCls} w-20 max-w-20 ${c.score.trim() === '' ? 'border-brand-2' : ''}`} inputMode="decimal" placeholder="?" value={c.score} onChange={(e) => upd(c.id, { score: e.target.value })} /></label>
          <button type="button" onClick={() => setS({ ...s, comps: s.comps.filter((x) => x.id !== c.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
        </div>))}
        <button type="button" onClick={() => setS({ ...s, comps: [...s.comps, { id: rowId(), name: t('Komponen', 'Component'), weight: '0', score: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Komponen', 'Component')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Target nilai akhir', 'Target final score')} value={s.target} onChange={(v) => setS({ ...s, target: v })} />
        <Field label={t('Nilai maksimal', 'Maximum score')} value={s.max} onChange={(v) => setS({ ...s, max: v })} />
      </div>
      <Stats cols={3}>
        <Stat label={t(`Nilai ${unknown.map((c) => c.name).join(' + ') || '?'} minimal`, `Minimum ${unknown.map((c) => c.name).join(' + ') || '?'} score`)} value={label} tone={tone as 'good' | 'bad' | undefined} sub={unknown.length ? t(`untuk nilai akhir ${fmt(target, 2)}`, `for a final of ${fmt(target, 2)}`) : t('kosongkan nilai yang belum ada', 'leave the missing score blank')} />
        <Stat label={t('Nilai terkumpul', 'Points banked')} value={fmt(tw ? sumKnown / tw : NaN, 2)} sub={t(`dari bobot ${fmt(tw - wu, 0)}% yang sudah ada`, `from the ${fmt(tw - wu, 0)}% already graded`)} />
        <Stat label={t('Bila nilainya 0 / maksimal', 'If it is 0 / maximum')} value={`${fmt(now, 1)} – ${fmt(tw ? (sumKnown + wu * max) / tw : NaN, 1)}`} sub={t('rentang nilai akhir yang mungkin', 'possible final range')} />
      </Stats>
      {tw !== 100 && <p className="text-sm text-amber-600 dark:text-amber-400">{t(`Total bobot ${fmt(tw, 0)}%, bukan 100%; dihitung sebagai rata-rata berbobot.`, `Weights total ${fmt(tw, 0)}%, not 100%; treated as a weighted average.`)}</p>}
      {wu > 0 && <div className="overflow-x-auto"><table className="w-full max-w-md text-sm">
        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-1">{t('Huruf', 'Letter')}</th><th className="p-1">{t('Nilai akhir ≥', 'Final ≥')}</th><th className="p-1 text-right">{t('Butuh', 'Needs')}</th></tr></thead>
        <tbody>{DEFAULT_SCALE.filter((b) => Number(b.min) > 0).map((b) => { const [l, tn] = status(need(Number(b.min))); return <tr key={b.letter} className="border-b"><td className="p-1 font-semibold">{b.letter}</td><td className="p-1">{b.min}</td><td className={`p-1 text-right font-mono ${tn === 'bad' ? 'text-red-500' : tn === 'good' ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>{l}</td></tr> })}</tbody>
      </table></div>}
      <Note>{t('Rumus: nilai dibutuhkan = (target × total bobot − Σ bobot × nilai yang sudah ada) ÷ bobot yang belum ada. Bila beberapa komponen dikosongkan, hasilnya nilai rata-rata yang dibutuhkan di semuanya. Batas huruf memakai skala umum (A ≥ 85, A- ≥ 80, …); cek pedoman kampusmu.', 'Formula: needed = (target × total weight − Σ weight × known score) ÷ the missing weight. With several blanks, it is the average needed across them. Letter cut-offs use a common scale (A ≥ 85, A- ≥ 80, …); check your university’s rules.')}</Note>
    </div>
  )
}
