import { Field, Note, Stat, Stats, fmt, dec } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { depthFor, flow, type Shape } from './manning'

// Drain and channel capacity with Manning's formula: section shape and size,
// water depth, roughness n and bed slope → area, wetted perimeter,
// hydraulic radius, velocity, discharge and Froude number, the velocity
// checked against silting and scour, and the normal depth for a target flow.

const N: [string, string, number][] = [
  ['Beton halus / pipa PVC', 'Smooth concrete / PVC pipe', 0.011],
  ['Beton biasa / U-ditch', 'Ordinary concrete / U-ditch', 0.013],
  ['Pasangan batu diplester', 'Plastered masonry', 0.015],
  ['Pasangan batu kali', 'Rubble masonry', 0.025],
  ['Saluran tanah bersih', 'Clean earth channel', 0.022],
  ['Saluran tanah berumput', 'Grassy earth channel', 0.03],
]
const VMAX: Record<string, number> = { '0.011': 4, '0.013': 3, '0.015': 2.5, '0.025': 2, '0.022': 0.9, '0.03': 1.2 }

interface S { shape: Shape; b: string; y: string; z: string; D: string; n: string; slope: string; fb: string; target: string }

export default function Debit() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('hitung-debit-saluran', () => ({ shape: 'persegi', b: '0.6', y: '0.4', z: '1', D: '0.6', n: '0.013', slope: '0.5', fb: '0.1', target: '' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const S = dec(s.slope) / 100
  const n = dec(s.n)
  const f = flow(s.shape, dec(s.y), dec(s.b), dec(s.z), dec(s.D), n, S)
  const vmax = VMAX[String(n)] ?? 3
  const yn = s.target ? depthFor(dec(s.target) / 1000, s.shape, dec(s.b), dec(s.z), dec(s.D), n, S) : null
  const height = s.shape === 'lingkaran' ? dec(s.D) : dec(s.y) + dec(s.fb)

  return (
    <div className="space-y-5">
      <Segmented label={t('Bentuk saluran', 'Section shape')} value={s.shape} options={[{ value: 'persegi', label: t('Persegi', 'Rectangle') }, { value: 'trapesium', label: t('Trapesium', 'Trapezoid') }, { value: 'segitiga', label: t('Segitiga', 'Triangle') }, { value: 'lingkaran', label: t('Pipa/gorong-gorong', 'Pipe/culvert') }]} onChange={set('shape')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.shape === 'lingkaran' ? <Field label={t('Diameter D (m)', 'Diameter D (m)')} value={s.D} onChange={set('D')} /> : s.shape !== 'segitiga' && <Field label={t('Lebar dasar b (m)', 'Bottom width b (m)')} value={s.b} onChange={set('b')} />}
        {(s.shape === 'trapesium' || s.shape === 'segitiga') && <Field label={t('Kemiringan talud 1 : z', 'Side slope 1 : z')} value={s.z} onChange={set('z')} hint={t('z datar per 1 tegak', 'z horizontal per 1 vertical')} />}
        <Field label={t('Tinggi air y (m)', 'Water depth y (m)')} value={s.y} onChange={set('y')} />
        <Field label={t('Kemiringan dasar (%)', 'Bed slope (%)')} value={s.slope} onChange={set('slope')} hint={`= ${fmt(S, 5)} m/m`} />
        {s.shape !== 'lingkaran' && <Field label={t('Tinggi jagaan (m)', 'Freeboard (m)')} value={s.fb} onChange={set('fb')} />}
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Kekasaran Manning n', 'Manning roughness n')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.n} onChange={(e) => setS({ ...s, n: e.target.value })}>
          {N.map(([id, e, v]) => <option key={v} value={String(v)}>{en ? e : id} · n = {v}</option>)}
        </select>
      </label>
      <Stats cols={4}>
        <Stat label={t('Debit Q', 'Discharge Q')} value={`${fmt(f.Q, 4)} m³/s`} tone="good" sub={`${fmt(f.Q * 1000, 1)} L/s`} />
        <Stat label={t('Kecepatan V', 'Velocity V')} value={`${fmt(f.V, 3)} m/s`} tone={f.V >= 0.6 && f.V <= vmax ? 'good' : 'bad'} sub={f.V < 0.6 ? t('terlalu lambat, rawan endapan', 'too slow, may silt') : f.V > vmax ? t(`melebihi ±${vmax} m/s, rawan gerus`, `over ≈${vmax} m/s, may scour`) : t(`aman (0,6–${vmax} m/s)`, `fine (0.6–${vmax} m/s)`)} />
        <Stat label={t('Luas basah A', 'Flow area A')} value={`${fmt(f.A, 4)} m²`} />
        <Stat label={t('Keliling basah P', 'Wetted perimeter P')} value={`${fmt(f.P, 3)} m`} />
        <Stat label={t('Jari-jari hidrolis R', 'Hydraulic radius R')} value={`${fmt(f.R, 4)} m`} />
        <Stat label={t('Lebar muka air T', 'Top width T')} value={`${fmt(f.T, 3)} m`} />
        <Stat label="Froude" value={fmt(f.Fr, 2)} sub={f.Fr < 1 ? t('subkritis (tenang)', 'subcritical') : t('superkritis (deras)', 'supercritical')} />
        <Stat label={t('Tinggi saluran total', 'Total channel height')} value={`${fmt(height, 2)} m`} sub={s.shape === 'lingkaran' ? t(`terisi ${fmt((dec(s.y) / dec(s.D)) * 100, 0)}%`, `${fmt((dec(s.y) / dec(s.D)) * 100, 0)}% full`) : t('air + jagaan', 'water + freeboard')} />
      </Stats>
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{t('Cari tinggi air untuk debit rencana', 'Find the depth for a design flow')}</legend>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Debit rencana (L/s)', 'Design flow (L/s)')} value={s.target} onChange={set('target')} />
          <Stat label={t('Tinggi air normal', 'Normal depth')} value={!s.target ? '–' : yn === null ? t('tidak muat', 'does not fit') : `${fmt(yn, 3)} m`} tone={s.target ? (yn === null ? 'bad' : 'good') : undefined} />
        </div>
      </fieldset>
      <Note>{t('Rumus Manning untuk aliran seragam. Debit rencana drainase dihitung dari curah hujan dan luas tangkapan (metode rasional) terlebih dahulu. Batas kecepatan adalah angka yang umum dipakai; untuk pipa terisi penuh tekanan, pakai rumus Hazen-Williams atau Darcy.', 'Manning’s formula for uniform flow. Work out the design flow from rainfall and catchment area first (rational method). Velocity limits are commonly used figures; for pipes running full under pressure use Hazen-Williams or Darcy instead.')}</Note>
    </div>
  )
}
