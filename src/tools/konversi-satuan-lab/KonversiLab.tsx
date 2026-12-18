import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { Field, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { useT } from '@/lib/i18n'
import { ANALYTES, a1cToIfcc, eag, ifccToA1c } from './units'

export default function KonversiLab() {
  const t = useT()
  const [id, setId] = useState('glu')
  const [val, setVal] = useState('126')
  const [toSi, setToSi] = useState(true)
  const [a1c, setA1c] = useState('7')
  const a = ANALYTES.find((x) => x.id === id)!
  const x = num(val)
  const out = toSi ? x * a.factor : x / a.factor
  const digits = (u: string) => (u.startsWith('µ') || u === 'g/L' ? 0 : 2)
  const pct = num(a1c)

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Pemeriksaan', 'Test')}
            <select className={inputCls} value={id} onChange={(e) => setId(e.target.value)}>
              {ANALYTES.map((x) => <option key={x.id} value={x.id}>{t(...x.name)}</option>)}
            </select>
          </label>
          <Field label={toSi ? a.conv : a.si} value={val} onChange={setVal} />
          <button type="button" onClick={() => { setToSi(!toSi); setVal(Number.isFinite(out) ? String(+out.toFixed(digits(toSi ? a.si : a.conv))) : '') }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm hover:bg-muted">
            <ArrowLeftRight className="size-4" /> {t('Balik', 'Swap')}
          </button>
        </div>
        <Stats cols={2}>
          <Stat label={toSi ? a.si : a.conv} value={Number.isFinite(out) ? fmt(out, digits(toSi ? a.si : a.conv)) : '—'} sub={a.factor >= 1 ? `${toSi ? '×' : '÷'} ${fmt(a.factor, 3)}` : `${toSi ? '÷' : '×'} ${fmt(1 / a.factor, 3)}`} />
          {a.ref && <Stat label={t('Rujukan umum dewasa', 'Typical adult range')} value={<span className="text-base">{a.ref} {a.conv}</span>} sub={t('Nilai rujukan tiap laboratorium bisa berbeda', 'Each lab’s reference range may differ')} />}
        </Stats>
        <table className="w-full text-sm tabular-nums">
          <thead className="text-xs text-muted-foreground"><tr><th className="py-1 text-left font-medium">{t('Pemeriksaan', 'Test')}</th><th className="text-right font-medium">{t('Konvensional', 'Conventional')}</th><th className="text-right font-medium">SI</th><th className="text-right font-medium">{t('Faktor', 'Factor')}</th></tr></thead>
          <tbody>
            {ANALYTES.map((x) => (
              <tr key={x.id} className={`border-t ${x.id === id ? 'bg-muted/50' : ''}`}>
                <td className="py-1">{t(...x.name)}</td>
                <td className="text-right">{x.conv}</td>
                <td className="text-right">{x.si}</td>
                <td className="text-right">{x.factor >= 1 ? `× ${fmt(x.factor, 3)}` : `÷ ${fmt(1 / x.factor, 3)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-semibold">HbA1c</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="HbA1c (%, NGSP)" value={a1c} onChange={setA1c} />
          <Stat label="IFCC (mmol/mol)" value={Number.isFinite(pct) ? fmt(a1cToIfcc(pct), 0) : '—'} sub={`${t('balik', 'back')}: ${fmt(ifccToA1c(a1cToIfcc(pct)), 1)}%`} />
          <Stat label={t('Rata-rata glukosa (eAG)', 'Estimated average glucose')} value={`${fmt(eag(pct), 0)} mg/dL`} sub={`${fmt(eag(pct) / 18.016, 1)} mmol/L`} />
        </div>
        <p className="text-xs text-muted-foreground">{t('< 5,7% normal · 5,7–6,4% prediabetes · ≥ 6,5% diabetes (ADA).', '< 5.7% normal · 5.7–6.4% prediabetes · ≥ 6.5% diabetes (ADA).')}</p>
      </div>
      <MedDisclaimer source={t('Faktor dari massa molar tiap zat (mis. glukosa 180,16 g/mol → 1 mmol/L = 18,016 mg/dL); HbA1c: persamaan master IFCC–NGSP dan studi ADAG (Nathan et al., Diabetes Care 2008).', 'Factors from each substance’s molar mass (e.g. glucose 180.16 g/mol → 1 mmol/L = 18.016 mg/dL); HbA1c: IFCC–NGSP master equation and the ADAG study (Nathan et al., Diabetes Care 2008).')} />
    </div>
  )
}
