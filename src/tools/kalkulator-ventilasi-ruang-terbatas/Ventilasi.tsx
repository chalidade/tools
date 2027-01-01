import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Confined space ventilation: space shape and size → volume; blower rating
// (m³/min or CFM) with duct losses → air changes per hour, time for a set
// number of air changes, and purge time from an initial to a target gas
// reading with a mixing factor (t = K · V/Q · ln(C₀/C)); plus the blower
// needed for a target air-change rate.

interface S { shape: 'kotak' | 'silinder'; l: string; w: string; h: string; d: string; unit: 'm3' | 'cfm'; q: string; loss: string; ach: string; changes: string; c0: string; c1: string; k: string }
const CFM = 0.0283168 // m³/min per CFM

export default function Ventilasi() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-ventilasi-ruang-terbatas', () => ({ shape: 'silinder', l: '3', w: '2', h: '6', d: '2.5', unit: 'cfm', q: '1000', loss: '25', ach: '20', changes: '7', c0: '40', c1: '10', k: '3' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const V = s.shape === 'kotak' ? dec(s.l) * dec(s.w) * dec(s.h) : Math.PI * (dec(s.d) / 2) ** 2 * dec(s.h)
  const rated = s.unit === 'cfm' ? dec(s.q) * CFM : dec(s.q)
  const Q = rated * (1 - Math.min(90, dec(s.loss)) / 100) // m³/min effective
  const ach = V > 0 ? (Q * 60) / V : 0
  const tChanges = Q > 0 ? (dec(s.changes) * V) / Q : 0
  const c0 = dec(s.c0), c1 = dec(s.c1)
  const purge = Q > 0 && c0 > c1 && c1 > 0 ? dec(s.k) * (V / Q) * Math.log(c0 / c1) : 0
  const needQ = (dec(s.ach) * V) / 60 / (1 - Math.min(90, dec(s.loss)) / 100)

  return (
    <div className="space-y-5">
      <Segmented label={t('Bentuk ruang', 'Space shape')} value={s.shape} options={[{ value: 'silinder', label: t('Silinder (tangki, sumur)', 'Cylinder (tank, manhole)') }, { value: 'kotak', label: t('Kotak (bak, ruang)', 'Box (pit, room)') }]} onChange={set('shape')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.shape === 'kotak' ? <>
          <Field label={t('Panjang (m)', 'Length (m)')} value={s.l} onChange={set('l')} />
          <Field label={t('Lebar (m)', 'Width (m)')} value={s.w} onChange={set('w')} />
        </> : <Field label={t('Diameter (m)', 'Diameter (m)')} value={s.d} onChange={set('d')} />}
        <Field label={t('Tinggi / panjang (m)', 'Height / length (m)')} value={s.h} onChange={set('h')} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Satuan blower', 'Blower unit')} value={s.unit} options={[{ value: 'cfm', label: 'CFM' }, { value: 'm3', label: 'm³/min' }]} onChange={set('unit')} />
        <div className="w-40"><Field label={t('Kapasitas blower', 'Blower rating')} value={s.q} onChange={set('q')} /></div>
        <div className="w-48"><Field label={t('Susut di ducting (%)', 'Duct losses (%)')} value={s.loss} onChange={set('loss')} hint={t('tiap belokan & panjang selang', 'bends and hose length')} /></div>
      </div>
      <Stats cols={4}>
        <Stat label={t('Volume ruang', 'Space volume')} value={`${fmt(V, 2)} m³`} />
        <Stat label={t('Aliran efektif', 'Effective flow')} value={`${fmt(Q, 2)} m³/min`} sub={`${fmt(Q / CFM, 0)} CFM`} />
        <Stat label={t('Pertukaran udara', 'Air changes')} value={`${fmt(ach, 1)} ×/${t('jam', 'h')}`} tone={ach >= dec(s.ach) ? 'good' : 'bad'} sub={t(`target ${s.ach} ×/jam`, `target ${s.ach}/h`)} />
        <Stat label={t('Blower yang dibutuhkan', 'Blower needed')} value={`${fmt(needQ / CFM, 0)} CFM`} sub={`${fmt(needQ, 2)} m³/min ${t('sebelum susut', 'before losses')}`} />
      </Stats>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Target pertukaran (×/jam)', 'Target (changes/h)')} value={s.ach} onChange={set('ach')} />
        <Field label={t('Jumlah pertukaran sebelum masuk', 'Changes before entry')} value={s.changes} onChange={set('changes')} />
        <Field label={t('Kadar awal (% LEL / ppm)', 'Initial reading (% LEL / ppm)')} value={s.c0} onChange={set('c0')} />
        <Field label={t('Kadar target', 'Target reading')} value={s.c1} onChange={set('c1')} />
        <Field label={t('Faktor campur K', 'Mixing factor K')} value={s.k} onChange={set('k')} hint={t('1 ideal, 3–10 buruk', '1 ideal, 3–10 poor')} />
      </div>
      <Stats cols={2}>
        <Stat label={t(`Waktu ${s.changes} kali pertukaran`, `Time for ${s.changes} changes`)} value={`${fmt(tChanges, 1)} ${t('menit', 'min')}`} tone="good" />
        <Stat label={t('Waktu purging ke kadar target', 'Purge time to target')} value={purge ? `${fmt(purge, 1)} ${t('menit', 'min')}` : '–'} tone="good" sub="t = K · V/Q · ln(C₀/C)" />
      </Stats>
      <Note>{t('Waktu purging hanya perkiraan; ruang tetap wajib diuji gas (O₂ 19,5–23,5%, LEL < 10%, H₂S, CO) sebelum masuk dan dipantau terus selama bekerja. Tiup udara bersih ke dasar ruang untuk gas berat, atau hisap dari bawah; jangan pernah memakai oksigen murni untuk ventilasi.', 'Purge time is an estimate; the space must still be gas-tested (O₂ 19.5–23.5%, LEL < 10%, H₂S, CO) before entry and monitored throughout. Blow clean air to the bottom for heavy gases, or extract from low down; never ventilate with pure oxygen.')}</Note>
    </div>
  )
}
