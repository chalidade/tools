import { Field, Note, Stat, Stats, dec, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Power factor correction: real power and the present and target cos φ →
// capacitor kVAR (P·(tan φ1 − tan φ2)), the capacitance in µF for the
// supply (single phase, or three phase in delta), kVA and current before
// and after, a step bank, and the reactive-energy charge it removes on
// tariffs that bill kVARh above 0.62 × kWh (cos φ below 0.85).

interface S { kw: string; pf1: string; pf2: string; phase: '1' | '3'; v: string; f: string; kwh: string; kvarhPrice: string }

export default function Kapasitor() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kapasitor', () => ({ kw: '50', pf1: '0.72', pf2: '0.95', phase: '3', v: '380', f: '50', kwh: '9000', kvarhPrice: '1114.74' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const P = dec(s.kw)
  const c1 = Math.min(0.9999, Math.max(0.1, dec(s.pf1)))
  const c2 = Math.min(1, Math.max(c1, dec(s.pf2)))
  const tan = (c: number) => Math.tan(Math.acos(c))
  const q = Math.max(0, P * (tan(c1) - tan(c2)))
  const V = dec(s.v), f = dec(s.f) || 50
  const three = s.phase === '3'
  const uF = V > 0 ? (three ? (q * 1000) / (3 * 2 * Math.PI * f * V * V) : (q * 1000) / (2 * Math.PI * f * V * V)) * 1e6 : 0
  const kva1 = P / c1, kva2 = P / c2
  const amp = (kva: number) => (V > 0 ? (kva * 1000) / (three ? Math.sqrt(3) * V : V) : 0)
  const step = q <= 15 ? 2.5 : q <= 50 ? 5 : q <= 150 ? 10 : 25
  const steps = Math.ceil(q / step)
  const kwh = num(s.kwh)
  const excess = (c: number) => Math.max(0, kwh * tan(c) - 0.62 * kwh)
  const saving = (excess(c1) - excess(c2)) * dec(s.kvarhPrice)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Daya aktif (kW)', 'Real power (kW)')} value={s.kw} onChange={set('kw')} />
        <Field label={t('cos φ sekarang', 'Present cos φ')} value={s.pf1} onChange={set('pf1')} />
        <Field label={t('cos φ target', 'Target cos φ')} value={s.pf2} onChange={set('pf2')} hint={t('umumnya 0,95', 'usually 0.95')} />
        <Segmented label={t('Sistem', 'Supply')} value={s.phase} options={[{ value: '1', label: t('1 fasa', '1 phase') }, { value: '3', label: t('3 fasa', '3 phase') }]} onChange={(v) => setS({ ...s, phase: v as S['phase'], v: v === '3' ? '380' : '220' })} />
        <Field label={t('Tegangan (V)', 'Voltage (V)')} value={s.v} onChange={set('v')} hint={three ? t('antar fasa', 'line to line') : undefined} />
        <Field label={t('Frekuensi (Hz)', 'Frequency (Hz)')} value={s.f} onChange={set('f')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Kapasitor dibutuhkan', 'Capacitor needed')} value={`${fmt(q, 2)} kVAR`} tone="good" sub={`tan φ ${fmt(tan(c1), 3)} → ${fmt(tan(c2), 3)}`} />
        <Stat label={t('Kapasitansi', 'Capacitance')} value={`${fmt(uF, 1)} µF`} sub={three ? t('per fasa, hubung delta', 'per phase, delta') : t('1 fasa', 'single phase')} />
        <Stat label={t('Bank bertahap', 'Step bank')} value={`${steps} × ${step} kVAR`} sub={t('dengan regulator cos φ', 'with a PF controller')} />
        <Stat label={t('Daya semu', 'Apparent power')} value={`${fmt(kva1, 1)} → ${fmt(kva2, 1)} kVA`} />
        <Stat label={t('Arus', 'Current')} value={`${fmt(amp(kva1), 1)} → ${fmt(amp(kva2), 1)} A`} sub={t(`turun ${fmt((1 - c1 / c2) * 100, 1)}%`, `down ${fmt((1 - c1 / c2) * 100, 1)}%`)} />
        <Stat label={t('Rugi kabel', 'Cable losses')} value={t(`turun ${fmt((1 - (c1 / c2) ** 2) * 100, 0)}%`, `down ${fmt((1 - (c1 / c2) ** 2) * 100, 0)}%`)} sub="∝ I²" />
      </Stats>
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{t('Denda kVARh (pelanggan bisnis/industri)', 'kVARh charge (business/industry)')}</legend>
        <div className="grid grid-cols-3 gap-3">
          <Field label={t('Pemakaian per bulan (kWh)', 'Monthly use (kWh)')} value={s.kwh} onChange={set('kwh')} />
          <Field label={t('Harga kVARh (Rp)', 'kVARh price (Rp)')} value={s.kvarhPrice} onChange={set('kvarhPrice')} />
          <Stat label={t('Hemat per bulan', 'Saved per month')} value={rp(saving)} tone={saving > 0 ? 'good' : undefined} sub={t(`kelebihan ${fmt(excess(c1), 0)} → ${fmt(excess(c2), 0)} kVARh`, `excess ${fmt(excess(c1), 0)} → ${fmt(excess(c2), 0)} kVARh`)} />
        </div>
      </fieldset>
      <Note>{t('Pakai kapasitor bertegangan kerja di atas tegangan sistem (mis. 440 V untuk 380 V) dan hindari koreksi berlebih (cos φ leading). Beban dengan banyak inverter/VFD menghasilkan harmonisa: pakai kapasitor dengan reaktor detuned. Tarif dan aturan kVARh mengikuti ketentuan PLN terbaru.', 'Use capacitors rated above the system voltage (e.g. 440 V on 380 V) and avoid over-correcting (leading PF). Loads with many inverters/VFDs produce harmonics: use detuned reactor banks. kVARh tariffs follow the utility’s current rules.')}</Note>
    </div>
  )
}
