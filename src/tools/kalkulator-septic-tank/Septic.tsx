import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Septic tank sizing after the method of SNI 2398:2017: occupants and
// wastewater per person → liquid volume for the retention time, sludge
// volume between desludging, freeboard, inside dimensions (L:W = 2:1, two
// compartments 2/3 + 1/3), and the soakaway (bidang resapan) area for the
// soil type.

const SOIL: Record<string, [string, string, number]> = {
  pasir: ['Pasir / kerikil', 'Sand / gravel', 50],
  pasirLempung: ['Pasir berlempung', 'Loamy sand', 33],
  lempungPasir: ['Lempung berpasir', 'Sandy loam', 25],
  lempung: ['Lempung / tanah liat', 'Clay loam', 12],
}

interface S { people: string; mode: 'kakus' | 'campur'; flow: string; td: string; years: string; depth: string; soil: string }

export default function Septic() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-septic-tank', () => ({ people: '5', mode: 'kakus', flow: '25', td: '2', years: '3', depth: '1.5', soil: 'pasirLempung' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const n = dec(s.people)
  const q = n * dec(s.flow) // L/day
  const liquid = q * Math.max(dec(s.td), 1) // L
  const sludgeRate = s.mode === 'kakus' ? 30 : 40 // L/person/year
  const sludge = n * sludgeRate * Math.max(dec(s.years), 1)
  const wet = (liquid + sludge) / 1000 // m³
  const h = Math.max(dec(s.depth), 1)
  const area = wet / h
  const W = Math.max(0.75, Math.sqrt(area / 2))
  const L = Math.max(1.5, area / W)
  const fb = 0.3
  const total = L * W * (h + fb)
  const perc = SOIL[s.soil][2] // L/m²/day
  const soak = q / perc

  return (
    <div className="space-y-5">
      <Segmented label={t('Air yang masuk', 'Wastewater')} value={s.mode} options={[{ value: 'kakus', label: t('Hanya kloset (black water)', 'Toilet only (black water)') }, { value: 'campur', label: t('Kloset + kamar mandi & dapur', 'Toilet + bath & kitchen') }]} onChange={(v) => setS({ ...s, mode: v as S['mode'], flow: v === 'kakus' ? '25' : '100' })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Jumlah penghuni', 'Occupants')} value={s.people} onChange={set('people')} />
        <Field label={t('Air limbah (L/orang/hari)', 'Wastewater (L/person/day)')} value={s.flow} onChange={set('flow')} />
        <Field label={t('Waktu tinggal (hari)', 'Retention (days)')} value={s.td} onChange={set('td')} hint={t('min. 2 hari', 'at least 2 days')} />
        <Field label={t('Kuras tiap (tahun)', 'Desludge every (years)')} value={s.years} onChange={set('years')} hint={t('2–5 tahun', '2–5 years')} />
        <Field label={t('Kedalaman air (m)', 'Liquid depth (m)')} value={s.depth} onChange={set('depth')} hint="1,5–2,1 m" />
        <label className="col-span-2 block space-y-1 text-sm sm:col-span-1"><span>{t('Jenis tanah (resapan)', 'Soil (soakaway)')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.soil} onChange={(e) => setS({ ...s, soil: e.target.value })}>
            {Object.entries(SOIL).map(([k, [id, en]]) => <option key={k} value={k}>{t(id, en)}</option>)}
          </select>
        </label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Volume basah', 'Wet volume')} value={`${fmt(wet, 2)} m³`} sub={t(`cair ${fmt(liquid / 1000, 2)} + lumpur ${fmt(sludge / 1000, 2)} m³`, `liquid ${fmt(liquid / 1000, 2)} + sludge ${fmt(sludge / 1000, 2)} m³`)} />
        <Stat label={t('Ukuran dalam (P × L)', 'Inside size (L × W)')} value={`${fmt(L, 2)} × ${fmt(W, 2)} m`} tone="good" sub={t(`tinggi ${fmt(h + fb, 2)} m (+${fb * 100} cm ruang udara)`, `height ${fmt(h + fb, 2)} m (+${fb * 100} cm freeboard)`)} />
        <Stat label={t('Ruang 1 / ruang 2', 'Chamber 1 / 2')} value={`${fmt((L * 2) / 3, 2)} / ${fmt(L / 3, 2)} m`} sub={t('sekat dengan lubang di 1/3 tinggi', 'baffle with openings at ⅓ depth')} />
        <Stat label={t('Volume galian', 'Excavation')} value={`${fmt((L + 0.3) * (W + 0.3) * (h + fb + 0.15), 2)} m³`} sub={t(`kapasitas total ${fmt(total, 2)} m³`, `total capacity ${fmt(total, 2)} m³`)} />
        <Stat label={t('Bidang resapan', 'Soakaway area')} value={`${fmt(soak, 1)} m²`} sub={t(`daya serap ±${perc} L/m²/hari`, `≈ ${perc} L/m²/day`)} />
        <Stat label={t('Atau sumur resapan Ø1 m', 'Or Ø1 m soak pit')} value={`${fmt(soak / Math.PI, 1)} m`} sub={t('kedalaman dinding berpori', 'depth of porous wall')} />
      </Stats>
      <Note>{t('Mengikuti cara hitung SNI 2398:2017 secara sederhana (lumpur 30 L/orang/tahun untuk kloset saja, 40 L bila bercampur air kamar mandi). Jarak tangki ke sumur air minimal 10 m dan resapan ke sumur minimal 10 m; di tanah liat, muka air tanah tinggi, atau lahan sempit pakai biofilter pabrikan. Uji daya serap tanah di lokasi untuk hasil yang pasti.', 'Follows the SNI 2398:2017 method in simplified form (sludge 30 L/person/year for toilet only, 40 L when mixed with bath water). Keep the tank and soakaway at least 10 m from any drinking-water well; on clay, high groundwater or tight plots use a packaged biofilter. Test the soil on site for a firm figure.')}</Note>
    </div>
  )
}
