import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Cost of studying: UKT per semester, one-off entry costs, and living
// costs entered per day, week, month or semester → per month, per
// semester and the whole study with yearly inflation, the share of each
// item, and how much to save each month before starting.

type Per = 'hari' | 'minggu' | 'bulan' | 'semester' | 'sekali'
interface Item { id: string; name: string; amount: string; per: Per }
interface S { ukt: string; sems: string; infl: string; saveMonths: string; items: Item[] }
const MONTHLY: Record<Per, number> = { hari: 30, minggu: 30 / 7, bulan: 1, semester: 1 / 6, sekali: 0 }

export default function BiayaKuliah() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-biaya-kuliah', () => ({
    ukt: '4.500.000', sems: '8', infl: '5', saveMonths: '12',
    items: ([['Uang pangkal / IPI', '0', 'sekali'], ['Laptop', '7.000.000', 'sekali'], ['Kos', '900.000', 'bulan'], ['Makan', '45.000', 'hari'], ['Transport', '100.000', 'minggu'], ['Kuota & listrik', '150.000', 'bulan'], ['Buku & fotokopi', '400.000', 'semester'], ['Pulang kampung', '600.000', 'semester'], ['Lain-lain', '300.000', 'bulan']] as [string, string, Per][]).map(([name, amount, per]) => ({ id: rowId(), name, amount, per })),
  }))
  const PERS: [Per, string, string][] = [['hari', 'per hari', 'per day'], ['minggu', 'per minggu', 'per week'], ['bulan', 'per bulan', 'per month'], ['semester', 'per semester', 'per semester'], ['sekali', 'sekali', 'one-off']]
  const ukt = num(s.ukt)
  const sems = Math.max(1, Math.floor(Number(s.sems) || 8))
  const infl = (Number(String(s.infl).replace(',', '.')) || 0) / 100
  const monthly = s.items.reduce((a, it) => a + num(it.amount) * MONTHLY[it.per], 0)
  const once = s.items.filter((it) => it.per === 'sekali').reduce((a, it) => a + num(it.amount), 0)
  const perSem = ukt + monthly * 6
  let total = once
  for (let k = 0; k < sems; k++) total += ukt + monthly * 6 * (1 + infl) ** Math.floor(k / 2)
  const firstSem = once + perSem
  const saveM = Math.max(1, Math.floor(Number(s.saveMonths) || 12))
  const upd = (id: string, p: Partial<Item>) => setS({ ...s, items: s.items.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const shares = [{ name: 'UKT', v: ukt }, ...s.items.filter((it) => it.per !== 'sekali').map((it) => ({ name: it.name, v: num(it.amount) * MONTHLY[it.per] * 6 }))].filter((x) => x.v > 0).sort((a, b) => b.v - a.v)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('UKT per semester', 'Tuition per semester')} value={s.ukt} onChange={(v) => setS({ ...s, ukt: v })} />
        <Field label={t('Lama studi (semester)', 'Semesters')} value={s.sems} onChange={(v) => setS({ ...s, sems: v })} />
        <Field label={t('Kenaikan biaya hidup / tahun (%)', 'Living cost rise / year (%)')} value={s.infl} onChange={(v) => setS({ ...s, infl: v })} />
        <Field label={t('Menabung selama (bulan)', 'Saving for (months)')} value={s.saveMonths} onChange={(v) => setS({ ...s, saveMonths: v })} />
      </div>
      <div className="space-y-2">{s.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={it.name} onChange={(e) => upd(it.id, { name: e.target.value })} aria-label={t('Biaya', 'Cost')} />
          <input className={`${inputCls} w-36 max-w-36 text-right`} inputMode="numeric" value={it.amount} onChange={(e) => upd(it.id, { amount: e.target.value })} aria-label={t('Jumlah', 'Amount')} />
          <select className={`${inputCls} w-36 max-w-36`} value={it.per} onChange={(e) => upd(it.id, { per: e.target.value as Per })} aria-label={t('Periode', 'Period')}>{PERS.map(([v, i, e]) => <option key={v} value={v}>{t(i, e)}</option>)}</select>
          <span className="w-32 text-right text-xs text-muted-foreground">{it.per === 'sekali' ? '' : `${rp(num(it.amount) * MONTHLY[it.per])}/${t('bln', 'mo')}`}</span>
          <button type="button" onClick={() => setS({ ...s, items: s.items.filter((x) => x.id !== it.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
        </div>))}
        <button type="button" onClick={() => setS({ ...s, items: [...s.items, { id: rowId(), name: '', amount: '0', per: 'bulan' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Biaya', 'Cost')}</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Biaya hidup per bulan', 'Living cost a month')} value={rp(monthly)} />
        <Stat label={t('Per semester', 'Per semester')} value={rp(perSem)} sub={t('UKT + 6 bulan hidup', 'tuition + 6 months living')} />
        <Stat label={t('Semester pertama', 'First semester')} value={rp(firstSem)} sub={t(`termasuk biaya sekali ${rp(once)}`, `incl. one-off ${rp(once)}`)} />
        <Stat label={t(`Total ${sems} semester`, `Total ${sems} semesters`)} value={rp(total)} tone="bad" sub={t(`biaya hidup naik ${fmt(infl * 100, 1)}%/tahun`, `living costs +${fmt(infl * 100, 1)}%/year`)} />
      </Stats>
      <Stats cols={2}>
        <Stat label={t('Tabungan per bulan untuk semester pertama', 'Monthly saving for the first semester')} value={rp(firstSem / saveM)} sub={t(`selama ${saveM} bulan`, `over ${saveM} months`)} />
        <Stat label={t('Kiriman per bulan saat kuliah', 'Monthly allowance while studying')} value={rp(monthly + ukt / 6)} sub={t('biaya hidup + UKT dicicil per bulan', 'living + tuition spread monthly')} />
      </Stats>
      <div className="space-y-1"><div className="text-sm font-medium">{t('Porsi biaya per semester', 'Share of cost per semester')}</div>
        {shares.map((x) => <div key={x.name} className="flex items-center gap-2 text-sm"><span className="w-36 truncate">{x.name}</span><div className="h-3 rounded bg-brand-2/70" style={{ width: `${(x.v / perSem) * 60}%` }} /><span className="text-xs text-muted-foreground">{fmt((x.v / perSem) * 100, 0)}%</span></div>)}
      </div>
      <Note>{t('UKT ditetapkan per kelompok sesuai kemampuan ekonomi; cek besaran tiap prodi di laman kampus dan kemungkinan KIP Kuliah atau beasiswa. Kenaikan tahunan hanya dikenakan ke biaya hidup; UKT dianggap tetap selama studi, seperti umumnya di PTN.', 'Tuition (UKT) is set per bracket by family income; check each programme on the university site and options like KIP Kuliah or scholarships. The yearly rise applies to living costs only; tuition is held fixed, as is usual at state universities.')}</Note>
    </div>
  )
}
