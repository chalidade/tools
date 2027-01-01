import { useState } from 'react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { AVOGADRO, FormulaError, molarMass, ph } from './chem'

type Tab = 'mr' | 'mol' | 'molar' | 'dilute' | 'ph'

/** A typed amount, never below 0: "0.125" and "0,125" alike. */
const pos = (s: string) => Math.max(0, dec(s))

const sci = (x: number) => {
  if (!Number.isFinite(x)) return '—'
  if (x !== 0 && (Math.abs(x) >= 1e6 || Math.abs(x) < 1e-3)) {
    const [m, e] = x.toExponential(3).split('e')
    return `${m.replace('.', fmt(1.5, 1)[1])} × 10${toSup(e)}`
  }
  return fmt(x, 4)
}
const SUP: Record<string, string> = { '-': '⁻', '+': '', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
const toSup = (s: string) => [...s].map((c) => SUP[c] ?? c).join('')

function useMr(formula: string) {
  try {
    return { r: molarMass(formula), err: '' }
  } catch (e) {
    return { r: null, err: e instanceof FormulaError ? e.message : 'error' }
  }
}

export default function KalkulatorKimia() {
  const t = useT()
  const [tab, setTab] = useState<Tab>('mr')
  const [formula, setFormula] = useState('C6H12O6')
  const { r, err } = useMr(formula)
  const Mr = r?.mass ?? 0

  const formulaField = (
    <div className="space-y-1">
      <Field label={t('Rumus kimia', 'Chemical formula')} value={formula} onChange={setFormula} numeric={false} placeholder="H2SO4, Ca(OH)2, CuSO4·5H2O" />
      <p className="text-xs text-muted-foreground">
        {r ? <>Mr = <b className="text-foreground">{fmt(Mr, 3)}</b> g/mol</> : formula.trim() ? <span className="text-red-500">{t(`Rumus tidak dikenali (${err})`, `Formula not recognised (${err})`)}</span> : null}
      </p>
    </div>
  )

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Hitung', 'Calculate')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mr', label: t('Massa molar', 'Molar mass') },
          { value: 'mol', label: 'Mol' },
          { value: 'molar', label: t('Molaritas', 'Molarity') },
          { value: 'dilute', label: t('Pengenceran', 'Dilution') },
          { value: 'ph', label: 'pH' },
        ]}
      />
      {tab === 'mr' && (
        <>
          {formulaField}
          {r && (
            <table className="w-full max-w-lg text-sm tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="py-1 text-left font-medium">{t('Unsur', 'Element')}</th>
                  <th className="text-right font-medium">{t('Jumlah', 'Count')}</th>
                  <th className="text-right font-medium">Ar × n</th>
                  <th className="text-right font-medium">% {t('massa', 'mass')}</th>
                </tr>
              </thead>
              <tbody>
                {r.parts.map((p) => (
                  <tr key={p.el} className="border-t">
                    <td className="py-1 font-medium">{p.el}</td>
                    <td className="text-right">{p.n}</td>
                    <td className="text-right">{fmt(p.mass, 3)}</td>
                    <td className="text-right">{fmt((p.mass / Mr) * 100, 2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
      {tab === 'mol' && <MolTab Mr={Mr} field={formulaField} />}
      {tab === 'molar' && <MolarTab Mr={Mr} field={formulaField} />}
      {tab === 'dilute' && <DiluteTab />}
      {tab === 'ph' && <PhTab />}
    </div>
  )
}

function MolTab({ Mr, field }: { Mr: number; field: React.ReactNode }) {
  const t = useT()
  const [from, setFrom] = useState<'g' | 'mol' | 'n' | 'L'>('g')
  const [v, setV] = useState('90')
  const x = from === 'n' ? Number(v.replace(',', '.')) || 0 : pos(v)
  const mol = from === 'g' ? (Mr ? x / Mr : NaN) : from === 'mol' ? x : from === 'n' ? x / AVOGADRO : x / 22.4
  return (
    <>
      {field}
      <div className="grid gap-3 sm:grid-cols-[auto_1fr] sm:items-end">
        <Segmented
          label={t('Yang diketahui', 'Given')}
          value={from}
          onChange={setFrom}
          options={[
            { value: 'g', label: t('Massa (g)', 'Mass (g)') },
            { value: 'mol', label: 'Mol' },
            { value: 'n', label: t('Partikel', 'Particles') },
            { value: 'L', label: t('Volume gas STP (L)', 'Gas volume STP (L)') },
          ]}
        />
        <Field label={t('Nilai', 'Value')} value={v} onChange={setV} hint={from === 'n' ? t('Boleh ditulis 3e23', 'You can type 3e23') : undefined} numeric={from !== 'n'} />
      </div>
      <Stats cols={4}>
        <Stat label="Mol (n)" value={sci(mol)} />
        <Stat label={t('Massa', 'Mass')} value={`${sci(mol * Mr)} g`} sub="n × Mr" />
        <Stat label={t('Jumlah partikel', 'Particles')} value={sci(mol * AVOGADRO)} sub={t('n × 6,022 × 10²³', 'n × 6.022 × 10²³')} />
        <Stat label={t('Volume gas (STP)', 'Gas volume (STP)')} value={`${sci(mol * 22.4)} L`} sub={t('n × 22,4 L', 'n × 22.4 L')} />
      </Stats>
    </>
  )
}

function MolarTab({ Mr, field }: { Mr: number; field: React.ReactNode }) {
  const t = useT()
  const [mode, setMode] = useState<'find-M' | 'find-g'>('find-g')
  const [g, setG] = useState(t('5,85', '5.85'))
  const [vol, setVol] = useState('250')
  const [M, setM] = useState(t('0,1', '0.1'))
  const L = pos(vol) / 1000
  const molarity = Mr && L ? pos(g) / Mr / L : NaN
  const grams = pos(M) * L * Mr
  return (
    <>
      {field}
      <Segmented
        label={t('Cari', 'Find')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'find-g', label: t('Massa yang ditimbang', 'Mass to weigh') },
          { value: 'find-M', label: t('Molaritas larutan', 'Solution molarity') },
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {mode === 'find-M' ? <Field label={t('Massa zat (g)', 'Mass of solute (g)')} value={g} onChange={setG} /> : <Field label={t('Molaritas target (M)', 'Target molarity (M)')} value={M} onChange={setM} />}
        <Field label={t('Volume larutan (mL)', 'Solution volume (mL)')} value={vol} onChange={setVol} />
      </div>
      <Stats cols={2}>
        {mode === 'find-M' ? (
          <Stat label={t('Molaritas', 'Molarity')} value={`${sci(molarity)} M`} sub="M = (g / Mr) × (1000 / mL)" />
        ) : (
          <Stat label={t('Timbang', 'Weigh')} value={`${sci(grams)} g`} sub="g = M × V(L) × Mr" />
        )}
        <Stat label="Mol" value={sci(mode === 'find-M' ? (Mr ? pos(g) / Mr : NaN) : pos(M) * L)} />
      </Stats>
    </>
  )
}

function DiluteTab() {
  const t = useT()
  const [m1, setM1] = useState('12')
  const [v1, setV1] = useState('')
  const [m2, setM2] = useState('1')
  const [v2, setV2] = useState('500')
  const vals = [m1, v1, m2, v2].map((s) => (s.trim() ? pos(s) : NaN))
  const blank = vals.findIndex((x) => Number.isNaN(x))
  const [a, b, c, d] = vals
  const solved = blank === 0 ? (c * d) / b : blank === 1 ? (c * d) / a : blank === 2 ? (a * b) / d : blank === 3 ? (a * b) / c : NaN
  const labels = ['M₁', 'V₁', 'M₂', 'V₂']
  const V1 = blank === 1 ? solved : b
  const V2 = blank === 3 ? solved : d
  return (
    <>
      <p className="text-sm text-muted-foreground">{t('Isi tiga, kosongkan satu yang dicari. M₁·V₁ = M₂·V₂ (satuan volume bebas, asal sama).', 'Fill in three and leave the unknown empty. M₁·V₁ = M₂·V₂ (any volume unit, as long as both match).')}</p>
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label={t('M₁ (pekat)', 'M₁ (stock)')} value={m1} onChange={setM1} />
        <Field label="V₁" value={v1} onChange={setV1} />
        <Field label={t('M₂ (encer)', 'M₂ (diluted)')} value={m2} onChange={setM2} />
        <Field label="V₂" value={v2} onChange={setV2} />
      </div>
      {blank >= 0 && vals.filter((x) => Number.isNaN(x)).length === 1 ? (
        <Stats cols={2}>
          <Stat label={labels[blank]} value={sci(solved)} />
          {Number.isFinite(V1) && Number.isFinite(V2) && V2 > V1 && <Stat label={t('Tambahkan pelarut', 'Add solvent')} value={sci(V2 - V1)} sub="V₂ − V₁" />}
        </Stats>
      ) : (
        <Note>{t('Kosongkan tepat satu kolom.', 'Leave exactly one field empty.')}</Note>
      )}
    </>
  )
}

function PhTab() {
  const t = useT()
  const [kind, setKind] = useState<'strong-acid' | 'strong-base' | 'weak-acid' | 'weak-base'>('strong-acid')
  const [c, setC] = useState(t('0,01', '0.01'))
  const [n, setN] = useState('1')
  const [k, setK] = useState(t('1,8e-5', '1.8e-5'))
  const K = Number(k.replace(',', '.'))
  const p = ph(kind, pos(c), Math.max(1, pos(n)), K)
  const weak = kind.startsWith('weak')
  const alpha = weak ? 10 ** (kind === 'weak-acid' ? -p : p - 14) / pos(c) : 1
  return (
    <>
      <Segmented
        label={t('Larutan', 'Solution')}
        value={kind}
        onChange={setKind}
        options={[
          { value: 'strong-acid', label: t('Asam kuat', 'Strong acid') },
          { value: 'strong-base', label: t('Basa kuat', 'Strong base') },
          { value: 'weak-acid', label: t('Asam lemah', 'Weak acid') },
          { value: 'weak-base', label: t('Basa lemah', 'Weak base') },
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t('Konsentrasi (M)', 'Concentration (M)')} value={c} onChange={setC} />
        {weak ? (
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {kind === 'weak-acid' ? 'Ka' : 'Kb'}
            <input className={inputCls} value={k} onChange={(e) => setK(e.target.value)} />
            <span className="block text-[11px] font-normal">{t('CH₃COOH Ka = 1,8 × 10⁻⁵ · NH₃ Kb = 1,8 × 10⁻⁵ (tulis 1,8e-5)', 'CH₃COOH Ka = 1.8 × 10⁻⁵ · NH₃ Kb = 1.8 × 10⁻⁵ (type 1.8e-5)')}</span>
          </label>
        ) : (
          <Field label={kind === 'strong-acid' ? t('Valensi (jumlah H⁺, mis. H₂SO₄ = 2)', 'Valence (H⁺ count, e.g. H₂SO₄ = 2)') : t('Valensi (jumlah OH⁻, mis. Ca(OH)₂ = 2)', 'Valence (OH⁻ count, e.g. Ca(OH)₂ = 2)')} value={n} onChange={setN} />
        )}
      </div>
      <Stats cols={4}>
        <Stat label="pH" value={Number.isFinite(p) ? fmt(p, 2) : '—'} sub={p < 7 ? t('asam', 'acidic') : p > 7 ? t('basa', 'basic') : t('netral', 'neutral')} />
        <Stat label="pOH" value={Number.isFinite(p) ? fmt(14 - p, 2) : '—'} />
        <Stat label="[H⁺]" value={`${sci(10 ** -p)} M`} />
        <Stat label="[OH⁻]" value={`${sci(10 ** (p - 14))} M`} sub={weak ? `α ≈ ${fmt(alpha * 100, 2)}%` : undefined} />
      </Stats>
      <Note>{t('Asam/basa lemah dihitung dengan Ka = x²/(C − x), lebih teliti dari √(Ka·C). Suhu 25 °C (Kw = 10⁻¹⁴).', 'Weak acids/bases solve Ka = x²/(C − x), more exact than √(Ka·C). At 25 °C (Kw = 10⁻¹⁴).')}</Note>
    </>
  )
}
