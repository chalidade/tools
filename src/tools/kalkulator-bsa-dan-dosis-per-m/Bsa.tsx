import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { rowId } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Body surface area (Mosteller, with Du Bois and Haycock beside it) and
// doses per m²: the doctor types each drug's dose per m² from the protocol;
// optional BSA cap and rounding. No drug database on purpose.

type F = 'mosteller' | 'dubois' | 'haycock'
const FORMULAS: Record<F, (cm: number, kg: number) => number> = {
  mosteller: (cm, kg) => Math.sqrt((cm * kg) / 3600),
  dubois: (cm, kg) => 0.007184 * kg ** 0.425 * cm ** 0.725,
  haycock: (cm, kg) => 0.024265 * kg ** 0.5378 * cm ** 0.3964,
}
interface Row { id: string; name: string; perM2: string; unit: string }

export default function Bsa() {
  const t = useT()
  const [cm, setCm] = useState('165')
  const [kg, setKg] = useState('60')
  const [f, setF] = useState<F>('mosteller')
  const [cap, setCap] = useState('')
  const [round, setRound] = useState('5')
  const [pct, setPct] = useState('100')
  const [rows, setRows] = useState<Row[]>([{ id: rowId(), name: t('Obat A', 'Drug A'), perM2: '75', unit: 'mg' }, { id: rowId(), name: t('Obat B', 'Drug B'), perM2: '600', unit: 'mg' }])
  const H = dec(cm), W = dec(kg)
  const all = Object.fromEntries((Object.keys(FORMULAS) as F[]).map((k) => [k, H > 0 && W > 0 ? FORMULAS[k](H, W) : NaN])) as Record<F, number>
  const raw = all[f]
  const capped = dec(cap) > 0 && raw > dec(cap)
  const area = capped ? dec(cap) : raw
  const step = dec(round)
  const dose = (r: Row) => { const d = dec(r.perM2) * area * (dec(pct) || 100) / 100; return step > 0 ? Math.round(d / step) * step : d }
  const upd = (id: string, p: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)))
  const label = { mosteller: 'Mosteller', dubois: 'Du Bois', haycock: 'Haycock' }
  const text = t(
    `TB ${fmt(H, 1)} cm, BB ${fmt(W, 1)} kg → LPT ${fmt(raw, 2)} m² (${label[f]})${capped ? `, dibatasi ${fmt(area, 2)} m²` : ''}${dec(pct) !== 100 ? `, dosis ${fmt(dec(pct), 0)}%` : ''}: ${rows.filter((r) => r.name).map((r) => `${r.name} ${fmt(dec(r.perM2), 2)} ${r.unit}/m² = ${fmt(dose(r), 2)} ${r.unit}`).join('; ')}.`,
    `Height ${fmt(H, 1)} cm, weight ${fmt(W, 1)} kg → BSA ${fmt(raw, 2)} m² (${label[f]})${capped ? `, capped at ${fmt(area, 2)} m²` : ''}${dec(pct) !== 100 ? `, ${fmt(dec(pct), 0)}% dose` : ''}: ${rows.filter((r) => r.name).map((r) => `${r.name} ${fmt(dec(r.perM2), 2)} ${r.unit}/m² = ${fmt(dose(r), 2)} ${r.unit}`).join('; ')}.`,
  )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Tinggi badan (cm)', 'Height (cm)')} value={cm} onChange={setCm} />
        <Field label={t('Berat badan (kg)', 'Weight (kg)')} value={kg} onChange={setKg} />
        <Field label={t('Batas LPT (m², opsional)', 'BSA cap (m², optional)')} value={cap} onChange={setCap} placeholder="2,0" />
        <Field label={t('Pembulatan dosis (0 = tanpa)', 'Round doses to (0 = none)')} value={round} onChange={setRound} />
      </div>
      <Segmented label={t('Rumus', 'Formula')} value={f} options={(Object.keys(FORMULAS) as F[]).map((k) => ({ value: k, label: `${label[k]} ${Number.isFinite(all[k]) ? fmt(all[k], 2) : ''}` }))} onChange={(v) => setF(v as F)} />
      <Stats cols={3}>
        <Stat label={t('Luas permukaan tubuh', 'Body surface area')} value={Number.isFinite(raw) ? `${fmt(raw, 2)} m²` : '–'} sub={label[f]} />
        <Stat label={t('LPT untuk dosis', 'BSA used for dosing')} value={Number.isFinite(area) ? `${fmt(area, 2)} m²` : '–'} sub={capped ? t('dibatasi', 'capped') : ''} tone={capped ? 'bad' : undefined} />
        <Stat label="BMI" value={H > 0 && W > 0 ? fmt(W / (H / 100) ** 2, 1) : '–'} sub="kg/m²" />
      </Stats>
      <div className="space-y-2 rounded-xl border p-3">
        <div className="flex flex-wrap items-end justify-between gap-2"><div className="text-sm font-medium">{t('Dosis per m² (dari protokol)', 'Dose per m² (from the protocol)')}</div><label className="flex items-center gap-2 text-sm">{t('Persen dosis', 'Dose level')} <input className={`${inputCls} w-20 max-w-20`} value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" />%</label></div>
        {rows.map((r) => <div key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
          <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} aria-label={t('Nama obat', 'Drug name')} />
          <input className={`${inputCls} w-24 max-w-24`} value={r.perM2} onChange={(e) => upd(r.id, { perM2: e.target.value })} inputMode="decimal" aria-label={t('Dosis per m²', 'Dose per m²')} />
          <select className={`${inputCls} w-24 max-w-24`} value={r.unit} onChange={(e) => upd(r.id, { unit: e.target.value })} aria-label={t('Satuan', 'Unit')}>{['mg', 'mcg', 'g', 'IU', 'mL'].map((u) => <option key={u}>{u}</option>)}</select>
          <span className="w-32 text-right font-mono font-semibold">{Number.isFinite(dose(r)) ? `${fmt(dose(r), 2)} ${r.unit}` : '–'}</span>
          <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
        </div>)}
        <button type="button" onClick={() => setRows([...rows, { id: rowId(), name: '', perM2: '', unit: 'mg' }])} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Obat', 'Drug')}</button>
      </div>
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('Mosteller = √(TB cm × BB kg / 3600). Du Bois = 0,007184 × BB^0,425 × TB^0,725. Haycock = 0,024265 × BB^0,5378 × TB^0,3964 (sering dipakai untuk anak). Batas LPT (mis. 2,0 m²) dan pengurangan dosis mengikuti protokol masing-masing; alat ini tidak menyimpan data dan tidak berisi daftar obat.', 'Mosteller = √(height cm × weight kg / 3600). Du Bois = 0.007184 × W^0.425 × H^0.725. Haycock = 0.024265 × W^0.5378 × H^0.3964 (often used in children). BSA caps (e.g. 2.0 m²) and dose reductions follow each protocol; nothing is saved and there is no drug list.')}</Note>
      <MedDisclaimer source="Mosteller RD. N Engl J Med 1987;317:1098; Du Bois D, Du Bois EF. Arch Intern Med 1916;17:863–71; Haycock GB et al. J Pediatr 1978;93:62–6." />
    </div>
  )
}
