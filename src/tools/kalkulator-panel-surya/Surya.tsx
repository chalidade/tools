import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Solar PV sizing: appliances (watts, count, hours a day) → daily energy;
// with peak sun hours and system losses → array size and number of panels;
// for off-grid also the battery bank (days of autonomy, depth of discharge,
// bank voltage), MPPT charge controller and inverter (peak load + surge
// margin); plus roof area, a rough cost and the grid bill it offsets.

interface Load { id: string; name: string; w: string; n: string; h: string }
interface S { mode: 'off' | 'on'; psh: string; loss: string; wp: string; volt: string; days: string; chem: 'lfp' | 'lead'; tariff: string; priceWp: string; loads: Load[] }

export default function Surya() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-panel-surya', () => ({
    mode: 'off', psh: '4', loss: '25', wp: '550', volt: '24', days: '1', chem: 'lfp', tariff: '1444.70', priceWp: '9000',
    loads: [
      { id: rowId(), name: 'Lampu LED', w: '10', n: '8', h: '6' },
      { id: rowId(), name: 'Kulkas', w: '90', n: '1', h: '12' },
      { id: rowId(), name: 'TV', w: '80', n: '1', h: '5' },
      { id: rowId(), name: 'Kipas angin', w: '45', n: '2', h: '8' },
      { id: rowId(), name: 'Pompa air', w: '250', n: '1', h: '1' },
    ],
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const wh = s.loads.reduce((a, l) => a + num(l.w) * num(l.n) * dec(l.h), 0)
  const peak = s.loads.reduce((a, l) => a + num(l.w) * num(l.n), 0)
  const derate = 1 - dec(s.loss) / 100
  const arrayWp = dec(s.psh) > 0 && derate > 0 ? wh / (dec(s.psh) * derate) : 0
  const panels = num(s.wp) > 0 ? Math.ceil(arrayWp / num(s.wp)) : 0
  const installed = panels * num(s.wp)
  const V = num(s.volt)
  const dod = s.chem === 'lfp' ? 0.9 : 0.5
  const batWh = s.mode === 'off' ? (wh * Math.max(0.5, dec(s.days))) / (dod * 0.95) : 0
  const batAh = V ? batWh / V : 0
  const mppt = V ? (installed / V) * 1.25 : 0
  const inverter = peak * 1.25
  const invSize = [300, 500, 1000, 1500, 2000, 3000, 5000, 8000, 10000].find((x) => x >= inverter) ?? Math.ceil(inverter / 1000) * 1000
  const monthKwh = (installed * dec(s.psh) * derate * 30) / 1000
  const upd = (id: string, p: Partial<Load>) => setS({ ...s, loads: s.loads.map((l) => (l.id === id ? { ...l, ...p } : l)) })

  return (
    <div className="space-y-5">
      <Segmented label={t('Sistem', 'System')} value={s.mode} options={[{ value: 'off', label: t('Off-grid (pakai baterai)', 'Off-grid (battery)') }, { value: 'on', label: t('On-grid (tanpa baterai)', 'Grid-tied (no battery)') }]} onChange={set('mode')} />
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Beban harian', 'Daily loads')}</p>
        {s.loads.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 text-sm">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-40 py-1`} value={l.name} onChange={(e) => upd(l.id, { name: e.target.value })} aria-label={t('Alat', 'Appliance')} />
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right`} inputMode="numeric" value={l.w} onChange={(e) => upd(l.id, { w: e.target.value })} aria-label="W" /><span>W ×</span>
            <input className={`${inputCls} h-9 max-w-16 py-1 text-right`} inputMode="numeric" value={l.n} onChange={(e) => upd(l.id, { n: e.target.value })} aria-label={t('Jumlah', 'Count')} /><span>×</span>
            <input className={`${inputCls} h-9 max-w-16 py-1 text-right`} inputMode="decimal" value={l.h} onChange={(e) => upd(l.id, { h: e.target.value })} aria-label={t('Jam per hari', 'Hours per day')} /><span>{t('jam', 'h')}</span>
            <span className="w-24 text-right tabular-nums text-muted-foreground">{fmt(num(l.w) * num(l.n) * dec(l.h), 0)} Wh</span>
            <button type="button" onClick={() => setS({ ...s, loads: s.loads.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, loads: [...s.loads, { id: rowId(), name: '', w: '', n: '1', h: '1' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah alat', 'Add appliance')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Jam matahari puncak (PSH)', 'Peak sun hours')} value={s.psh} onChange={set('psh')} hint={t('Indonesia umumnya 3,5–5', 'Indonesia usually 3.5–5')} />
        <Field label={t('Rugi sistem (%)', 'System losses (%)')} value={s.loss} onChange={set('loss')} hint={t('panas, kabel, inverter', 'heat, cables, inverter')} />
        <Field label={t('Daya per panel (Wp)', 'Panel rating (Wp)')} value={s.wp} onChange={set('wp')} />
        <Field label={t('Harga sistem per Wp (Rp)', 'System price per Wp (Rp)')} value={s.priceWp} onChange={set('priceWp')} />
        {s.mode === 'off' && <>
          <Field label={t('Tegangan baterai (V)', 'Battery bank (V)')} value={s.volt} onChange={set('volt')} hint="12 / 24 / 48" />
          <Field label={t('Hari cadangan', 'Days of autonomy')} value={s.days} onChange={set('days')} />
          <Segmented label={t('Jenis baterai', 'Battery type')} value={s.chem} options={[{ value: 'lfp', label: 'LiFePO4 (DoD 90%)' }, { value: 'lead', label: t('Aki VRLA (DoD 50%)', 'Lead-acid (DoD 50%)') }]} onChange={set('chem')} />
        </>}
        <Field label={t('Tarif PLN (Rp/kWh)', 'Grid tariff (Rp/kWh)')} value={s.tariff} onChange={set('tariff')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Energi per hari', 'Energy per day')} value={`${fmt(wh / 1000, 2)} kWh`} sub={t(`beban puncak ${fmt(peak, 0)} W`, `peak load ${fmt(peak, 0)} W`)} />
        <Stat label={t('Panel surya', 'Solar panels')} value={t(`${panels} × ${s.wp} Wp`, `${panels} × ${s.wp} Wp`)} tone="good" sub={t(`${fmt(installed / 1000, 2)} kWp, butuh ${fmt(arrayWp, 0)} Wp`, `${fmt(installed / 1000, 2)} kWp, need ${fmt(arrayWp, 0)} Wp`)} />
        <Stat label={t('Luas atap', 'Roof area')} value={`±${fmt(installed * 0.0047, 1)} m²`} />
        <Stat label={t('Inverter', 'Inverter')} value={`${fmt(invSize, 0)} W`} sub={t('beban puncak +25%; motor/pompa butuh lonjakan 3×', 'peak +25%; motors need 3× surge')} />
        {s.mode === 'off' && <>
          <Stat label={t('Baterai', 'Battery bank')} value={`${fmt(batAh, 0)} Ah @ ${V} V`} sub={`${fmt(batWh / 1000, 2)} kWh`} />
          <Stat label={t('Solar charge controller', 'Charge controller')} value={`MPPT ≥ ${fmt(Math.ceil(mppt), 0)} A`} />
        </>}
        <Stat label={t('Produksi per bulan', 'Output per month')} value={`${fmt(monthKwh, 0)} kWh`} sub={t(`setara ${rp(monthKwh * dec(s.tariff))}`, `worth ${rp(monthKwh * dec(s.tariff))}`)} />
        <Stat label={t('Perkiraan biaya', 'Rough cost')} value={rp(installed * num(s.priceWp))} sub={monthKwh ? t(`balik modal ±${fmt((installed * num(s.priceWp)) / (monthKwh * dec(s.tariff) * 12), 1)} th`, `payback ≈ ${fmt((installed * num(s.priceWp)) / (monthKwh * dec(s.tariff) * 12), 1)} yr`) : undefined} />
      </Stats>
      <Note>{t('Hitungan awal untuk merencanakan, bukan desain final. On-grid di rumah PLN butuh izin PLTS atap dan meter ekspor-impor. Pasang panel menghadap utara untuk lokasi di selatan khatulistiwa (sebagian besar Indonesia), tanpa bayangan pukul 09.00–15.00.', 'A first estimate for planning, not a final design. Grid-tied rooftop solar in Indonesia needs utility approval and an export-import meter. Face panels north if you are south of the equator (most of Indonesia), unshaded 09:00–15:00.')}</Note>
    </div>
  )
}
