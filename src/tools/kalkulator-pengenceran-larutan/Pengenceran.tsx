import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { tr, useT } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'
import { serial, soluteGrams, solveDilution } from './dilution'

export default function Pengenceran() {
  const t = useT()
  const [tab, setTab] = useState<'c1v1' | 'serial' | 'solid'>('c1v1')
  const [vals, setVals] = useState(['70', '', '10', '100'])
  const [c0, setC0] = useState('1000')
  const [factor, setFactor] = useState('10')
  const [steps, setSteps] = useState('6')
  const [vol, setVol] = useState('1')
  const [pct, setPct] = useState(() => tr('0,9', '0.9'))
  const [svol, setSvol] = useState('500')
  const [unitC, setUnitC] = useState('%')
  const [unitV, setUnitV] = useState('mL')

  const nums = vals.map((v) => (v.trim() ? num(v) : NaN))
  const blank = nums.findIndex(Number.isNaN)
  const [a, b, c, d] = nums
  const known = (x: number) => (Number.isNaN(x) ? undefined : x)
  const sol = solveDilution({ c1: known(a), v1: known(b), c2: known(c), v2: known(d) })
  const rows = serial(num(c0), Math.max(1.0001, num(factor)), Math.min(20, Math.max(1, Math.floor(num(steps)))), num(vol))

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Work out')} value={tab} onChange={setTab} options={[{ value: 'c1v1', label: 'C₁V₁ = C₂V₂' }, { value: 'serial', label: t('Pengenceran bertingkat', 'Serial dilution') }, { value: 'solid', label: t('Larutan dari padatan (% b/v)', 'From a solid (% w/v)') }]} />
      {tab === 'c1v1' && (
        <>
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="flex items-center gap-2">{t('Satuan konsentrasi', 'Concentration unit')}<input className="w-20 rounded-lg border bg-background px-2 py-1" value={unitC} onChange={(e) => setUnitC(e.target.value)} /></label>
            <label className="flex items-center gap-2">{t('Satuan volume', 'Volume unit')}<input className="w-20 rounded-lg border bg-background px-2 py-1" value={unitV} onChange={(e) => setUnitV(e.target.value)} /></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {[t('C₁ stok', 'C₁ stock'), 'V₁', t('C₂ target', 'C₂ target'), 'V₂'].map((l, i) => (
              <Field key={i} label={`${l} (${i % 2 ? unitV : unitC})`} value={vals[i]} onChange={(v) => setVals(vals.map((x, j) => (j === i ? v : x)))} />
            ))}
          </div>
          {sol ? (
            <>
              <Stats cols={3}>
                <Stat label={['C₁', 'V₁', 'C₂', 'V₂'][blank]} value={`${fmt([sol.c1, sol.v1, sol.c2, sol.v2][blank], 4)} ${blank % 2 ? unitV : unitC}`} />
                {sol.v2 > sol.v1 && <Stat label={t('Tambah pelarut', 'Add diluent')} value={`${fmt(sol.v2 - sol.v1, 4)} ${unitV}`} sub="V₂ − V₁" />}
                <Stat label={t('Faktor pengenceran', 'Dilution factor')} value={`1 : ${fmt(sol.c1 / sol.c2, 3)}`} />
              </Stats>
              {sol.c2 > sol.c1 ? (
                <Note>{t('C₂ lebih besar dari C₁: larutan tidak bisa dipekatkan dengan pengenceran.', 'C₂ is larger than C₁: dilution cannot concentrate a solution.')}</Note>
              ) : (
                <p className="rounded-xl border bg-muted/40 p-3 text-sm">{t(`Ambil ${fmt(sol.v1, 4)} ${unitV} larutan stok ${fmt(sol.c1, 4)} ${unitC}, tambahkan pelarut sampai volume total ${fmt(sol.v2, 4)} ${unitV}.`, `Take ${fmt(sol.v1, 4)} ${unitV} of the ${fmt(sol.c1, 4)} ${unitC} stock and make up to ${fmt(sol.v2, 4)} ${unitV} with diluent.`)}</p>
              )}
            </>
          ) : (
            <Note>{t('Kosongkan tepat satu kolom yang dicari; tiga lainnya lebih dari nol.', 'Leave exactly one field empty; the other three must be above zero.')}</Note>
          )}
        </>
      )}
      {tab === 'serial' && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label={t('Konsentrasi awal', 'Starting concentration')} value={c0} onChange={setC0} />
            <Field label={t('Faktor per tahap (mis. 10 = 1:10)', 'Factor per step (10 = 1:10)')} value={factor} onChange={setFactor} />
            <Field label={t('Jumlah tabung', 'Tubes')} value={steps} onChange={setSteps} />
            <Field label={t('Volume akhir per tabung (mL)', 'Final volume per tube (mL)')} value={vol} onChange={setVol} />
          </div>
          <p className="text-sm">{t(`Tiap tabung: ${fmt(rows[0]?.transfer ?? 0, 4)} mL dari tabung sebelumnya + ${fmt(rows[0]?.diluent ?? 0, 4)} mL pelarut.`, `Each tube: ${fmt(rows[0]?.transfer ?? 0, 4)} mL from the previous tube + ${fmt(rows[0]?.diluent ?? 0, 4)} mL diluent.`)}</p>
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs text-muted-foreground"><tr><th className="py-1 text-left font-medium">{t('Tabung', 'Tube')}</th><th className="text-right font-medium">{t('Pengenceran', 'Dilution')}</th><th className="text-right font-medium">{t('Konsentrasi', 'Concentration')}</th><th className="text-right font-medium">{t('Pindahkan', 'Transfer')}</th><th className="text-right font-medium">{t('Pelarut', 'Diluent')}</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.tube} className="border-t"><td className="py-1">{r.tube}</td><td className="text-right">1 : {fmt(r.total, 2)}</td><td className="text-right">{r.conc >= 0.001 ? fmt(r.conc, 4) : r.conc.toExponential(3)}</td><td className="text-right">{fmt(r.transfer, 4)} mL</td><td className="text-right">{fmt(r.diluent, 4)} mL</td></tr>)}</tbody>
          </table>
        </>
      )}
      {tab === 'solid' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('Konsentrasi (% b/v = g per 100 mL)', 'Concentration (% w/v = g per 100 mL)')} value={pct} onChange={setPct} />
            <Field label={t('Volume larutan (mL)', 'Solution volume (mL)')} value={svol} onChange={setSvol} />
          </div>
          <Stats cols={2}>
            <Stat label={t('Timbang zat', 'Weigh solute')} value={`${fmt(soluteGrams(num(pct), num(svol)), 4)} g`} sub={`${fmt(soluteGrams(num(pct), num(svol)) * 1000, 1)} mg`} />
            <Stat label={t('Larutkan sampai', 'Dissolve and make up to')} value={`${fmt(num(svol), 1)} mL`} />
          </Stats>
          <Note>{t('Contoh: NaCl 0,9% sebanyak 500 mL = 4,5 g NaCl dilarutkan sampai 500 mL.', 'Example: 500 mL of 0.9% NaCl = 4.5 g NaCl made up to 500 mL.')}{!PACKAGED && t(' Untuk molaritas dari rumus kimia pakai Kalkulator Kimia.', ' For molarity from a formula use the Chemistry Calculator.')}</Note>
        </>
      )}
    </div>
  )
}
