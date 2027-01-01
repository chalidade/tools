import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Pump sizing: flow, static head (suction lift + delivery height), pipe
// length, diameter and material, fittings and the pump efficiency →
// velocity, friction loss (Hazen–Williams), total head, hydraulic power,
// shaft power and the next standard motor size.

interface S { q: string; unit: 'm3h' | 'lps' | 'lpm'; suc: string; del: string; len: string; dia: string; c: string; fit: string; eff: string; sg: string }
const MOTORS = [0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250]
const PIPES: [string, string, string][] = [['150', 'PVC / HDPE baru', 'New PVC / HDPE'], ['140', 'Pipa tembaga / PVC lama', 'Copper / older PVC'], ['120', 'Baja baru / galvanis', 'New steel / galvanised'], ['100', 'Besi tuang / baja berkarat', 'Cast iron / rusty steel']]

export default function Pompa() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-pompa-dan-head', () => ({ q: '20', unit: 'm3h', suc: '3', del: '25', len: '120', dia: '65', c: '150', fit: '15', eff: '65', sg: '1' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const qm3s = s.unit === 'm3h' ? dec(s.q) / 3600 : s.unit === 'lps' ? dec(s.q) / 1000 : dec(s.q) / 60000
  const d = dec(s.dia) / 1000
  const area = (Math.PI * d * d) / 4
  const v = area ? qm3s / area : 0
  const L = dec(s.len) * (1 + dec(s.fit) / 100)
  // Hazen–Williams head loss, SI: hf = 10.67 · L · Q^1.852 / (C^1.852 · d^4.87)
  const hf = d && dec(s.c) ? (10.67 * L * qm3s ** 1.852) / (dec(s.c) ** 1.852 * d ** 4.87) : 0
  const stat = dec(s.suc) + dec(s.del)
  const H = stat + hf + (v * v) / (2 * 9.81)
  const P = (dec(s.sg) * 1000 * 9.81 * qm3s * H) / 1000 // kW
  const shaft = dec(s.eff) ? P / (dec(s.eff) / 100) : 0
  const motor = MOTORS.find((m) => m >= shaft * 1.15) ?? Math.ceil(shaft * 1.15)

  return (
    <div className="space-y-5">
      <Segmented label={t('Satuan debit', 'Flow unit')} value={s.unit} options={[{ value: 'm3h', label: 'm³/jam' }, { value: 'lps', label: 'L/detik' }, { value: 'lpm', label: 'L/menit' }]} onChange={(x) => setS({ ...s, unit: x as S['unit'] })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Debit', 'Flow')} value={s.q} onChange={set('q')} />
        <Field label={t('Tinggi hisap (m)', 'Suction lift (m)')} value={s.suc} onChange={set('suc')} hint={t('muka air ke pompa', 'water level to pump')} />
        <Field label={t('Tinggi buang (m)', 'Delivery height (m)')} value={s.del} onChange={set('del')} hint={t('pompa ke titik keluar', 'pump to outlet')} />
        <Field label={t('Massa jenis relatif', 'Specific gravity')} value={s.sg} onChange={set('sg')} hint={t('air = 1', 'water = 1')} />
        <Field label={t('Panjang pipa total (m)', 'Total pipe length (m)')} value={s.len} onChange={set('len')} />
        <Field label={t('Diameter dalam pipa (mm)', 'Pipe inner diameter (mm)')} value={s.dia} onChange={set('dia')} hint={t('2½" ≈ 65 mm, 3" ≈ 80 mm', '2½" ≈ 65 mm, 3" ≈ 80 mm')} />
        <Field label={t('Tambahan fitting (%)', 'Fittings allowance (%)')} value={s.fit} onChange={set('fit')} hint={t('belokan, katup: 10–30%', 'bends, valves: 10–30%')} />
        <Field label={t('Efisiensi pompa (%)', 'Pump efficiency (%)')} value={s.eff} onChange={set('eff')} />
      </div>
      <Segmented label={t('Bahan pipa (C Hazen–Williams)', 'Pipe material (Hazen–Williams C)')} value={s.c} options={PIPES.map(([c, id, en]) => ({ value: c, label: `${t(id, en)} · ${c}` }))} onChange={set('c')} />
      <Stats cols={4}>
        <Stat label={t('Head total', 'Total head')} value={`${fmt(H, 1)} m`} sub={t(`statis ${fmt(stat, 1)} + gesek ${fmt(hf, 1)} m`, `static ${fmt(stat, 1)} + friction ${fmt(hf, 1)} m`)} />
        <Stat label={t('Kecepatan aliran', 'Flow velocity')} value={`${fmt(v, 2)} m/s`} tone={v >= 0.6 && v <= 2.5 ? 'good' : 'bad'} sub={v > 2.5 ? t('terlalu cepat, perbesar pipa', 'too fast, use a bigger pipe') : v < 0.6 ? t('lambat, pipa bisa diperkecil', 'slow, pipe could be smaller') : t('wajar (0,6–2,5 m/s)', 'fine (0.6–2.5 m/s)')} />
        <Stat label={t('Daya hidrolik', 'Hydraulic power')} value={`${fmt(P, 2)} kW`} sub="ρ·g·Q·H" />
        <Stat label={t('Daya poros', 'Shaft power')} value={`${fmt(shaft, 2)} kW`} sub={`≈ ${fmt(shaft * 1.341, 1)} HP`} />
      </Stats>
      <Stats cols={2}>
        <Stat label={t('Motor yang disarankan', 'Suggested motor')} value={`${fmt(motor, motor < 1 ? 2 : 1)} kW`} sub={t(`≈ ${fmt(motor * 1.341, 1)} HP, cadangan 15%`, `≈ ${fmt(motor * 1.341, 1)} HP, 15% margin`)} tone="good" />
        <Stat label={t('Debit', 'Flow')} value={`${fmt(qm3s * 3600, 2)} m³/jam`} sub={`${fmt(qm3s * 1000, 2)} L/s · ${fmt(qm3s * 60000, 0)} L/min`} />
      </Stats>
      {dec(s.suc) > 7 && <p className="text-sm text-red-500">{t('Tinggi hisap di atas ±7 m: pompa sentrifugal permukaan sulit menghisap (kavitasi). Turunkan pompa atau pakai pompa submersible.', 'Suction lift above about 7 m: a surface centrifugal pump will struggle (cavitation). Lower the pump or use a submersible.')}</p>}
      <Note>{t('Rugi gesek dihitung dengan Hazen–Williams untuk air pada suhu biasa; fitting ditambahkan sebagai persen panjang pipa. Pilih pompa yang kurva head–debitnya melewati titik kerja ini (debit dan head total).', 'Friction is Hazen–Williams for water at normal temperature; fittings are added as a percentage of pipe length. Choose a pump whose head–flow curve passes through this duty point (flow and total head).')}</Note>
    </div>
  )
}
