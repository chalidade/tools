import { FileSpreadsheet } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Children's education fund: today's cost of each school stage, the child's
// age and the stage's starting age → the cost then (education inflation),
// and the monthly saving needed from now until each stage at an expected
// investment return. Stages can be switched off or edited.

interface Stage {
  on: boolean
  name: [string, string]
  age: string
  cost: string
}
interface State {
  child: string
  age: string
  infl: string
  ret: string
  stages: Stage[]
}

/** Monthly deposit that grows to `fv` in `months` at a yearly return r (monthly compounding). */
function monthlyFor(fv: number, months: number, r: number) {
  if (months <= 0) return fv
  const i = r / 12
  return i === 0 ? fv / months : (fv * i) / ((1 + i) ** months - 1)
}

const blank = (): State => ({
  child: '',
  age: '2',
  infl: '10',
  ret: '7',
  stages: [
    { on: true, name: ['TK', 'Kindergarten'], age: '4', cost: '15.000.000' },
    { on: true, name: ['SD', 'Primary'], age: '6', cost: '25.000.000' },
    { on: true, name: ['SMP', 'Junior high'], age: '12', cost: '20.000.000' },
    { on: true, name: ['SMA', 'Senior high'], age: '15', cost: '25.000.000' },
    { on: true, name: ['Kuliah (S1)', 'University'], age: '18', cost: '60.000.000' },
  ],
})

export default function DanaPendidikan() {
  const t = useT()
  const [s, setS] = useSaved<State>('kalkulator-dana-pendidikan-anak', blank)
  const lang = useLang() === 'en' ? 1 : 0
  const set = (x: Partial<State>) => setS({ ...s, ...x })
  const setStage = (i: number, x: Partial<Stage>) => set({ stages: s.stages.map((st, k) => (k === i ? { ...st, ...x } : st)) })
  const rows = s.stages.map((st) => {
    const years = Math.max(0, num(st.age) - num(s.age))
    const future = num(st.cost) * (1 + num(s.infl) / 100) ** years
    return { st, years, future, monthly: st.on ? monthlyFor(future, Math.round(years * 12), num(s.ret) / 100) : 0 }
  })
  const on = rows.filter((r) => r.st.on)
  const totalFuture = on.reduce((a, r) => a + r.future, 0)
  const totalMonthly = on.reduce((a, r) => a + r.monthly, 0)
  const exportXlsx = () =>
    saveXlsx('dana-pendidikan.xlsx', [
      {
        name: t('Dana pendidikan', 'Education fund'),
        rows: [
          [t('Jenjang', 'Stage'), t('Usia masuk', 'Starting age'), t('Tahun lagi', 'Years away'), t('Biaya sekarang', 'Cost today'), t('Biaya nanti', 'Future cost'), t('Setoran per bulan', 'Monthly saving')],
          ...on.map((r) => [r.st.name[lang], num(r.st.age), r.years, num(r.st.cost), Math.round(r.future), Math.round(r.monthly)]),
          ['Total', null, null, null, Math.round(totalFuture), Math.round(totalMonthly)],
        ],
        money: [3, 4, 5],
      },
    ])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama anak (opsional)', 'Child’s name (optional)')} numeric={false} value={s.child} onChange={(v) => set({ child: v })} />
        <Field label={t('Usia anak sekarang (tahun)', 'Child’s age now')} value={s.age} onChange={(v) => set({ age: v })} />
        <Field label={t('Inflasi pendidikan (%/th)', 'Education inflation (%/yr)')} value={s.infl} onChange={(v) => set({ infl: v })} hint={t('Umumnya 10–15%', 'Typically 10–15%')} />
        <Field label={t('Imbal hasil investasi (%/th)', 'Investment return (%/yr)')} value={s.ret} onChange={(v) => set({ ret: v })} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1" /><th>{t('Jenjang', 'Stage')}</th><th>{t('Usia masuk', 'Age')}</th><th>{t('Biaya masuk sekarang (Rp)', 'Entry cost today (Rp)')}</th><th className="text-right">{t('Biaya nanti', 'Future cost')}</th><th className="text-right">{t('Setoran/bulan', 'Per month')}</th></tr></thead>
          <tbody className="divide-y">
            {rows.map((r, i) => (
              <tr key={i} className={r.st.on ? '' : 'opacity-50'}>
                <td className="py-1.5 pr-2"><input type="checkbox" checked={r.st.on} onChange={(e) => setStage(i, { on: e.target.checked })} aria-label={r.st.name[lang]} /></td>
                <td className="pr-2">{r.st.name[lang]}</td>
                <td className="w-20 pr-2"><input className={inputCls} inputMode="numeric" value={r.st.age} onChange={(e) => setStage(i, { age: e.target.value })} aria-label={t('Usia masuk', 'Starting age')} /></td>
                <td className="w-44 pr-2"><input className={inputCls} inputMode="decimal" value={r.st.cost} onChange={(e) => setStage(i, { cost: e.target.value })} aria-label={t('Biaya sekarang', 'Cost today')} /></td>
                <td className="text-right tabular-nums">{rp(r.future)}<span className="block text-[11px] text-muted-foreground">{t(`${r.years} th lagi`, `in ${r.years} yrs`)}</span></td>
                <td className="text-right font-medium tabular-nums">{r.years === 0 && r.st.on ? t('sekarang', 'now') : rp(r.monthly)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Stats cols={3}>
        <Stat label={t('Total biaya nanti', 'Total future cost')} value={rp(totalFuture)} />
        <Stat label={t('Total setoran per bulan (mulai sekarang)', 'Total monthly saving (from now)')} value={rp(totalMonthly)} />
        <Stat label={t('Setara biaya hari ini', 'In today’s money')} value={rp(on.reduce((a, r) => a + num(r.st.cost), 0))} />
      </Stats>
      <button type="button" onClick={exportXlsx} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      <Note>{t('Setoran tiap jenjang dihitung terpisah, dari sekarang sampai jenjang itu dimulai, dengan imbal hasil dibungakan bulanan. Biaya yang dimasukkan sebaiknya uang pangkal plus biaya tahun pertama di sekolah incaran. Untuk tujuan di bawah 3 tahun, pilih instrumen yang stabil (deposito, reksa dana pasar uang). Tersimpan di perangkat ini.', 'Each stage is funded separately, from now until it starts, with returns compounded monthly. Enter the entry fee plus the first year’s fees at the school you have in mind. For goals under 3 years away, pick stable instruments (deposits, money market funds). Saved on this device.')}</Note>
    </div>
  )
}
