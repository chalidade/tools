import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Generator and UPS sizing: loads with watts, count and whether they start
// a motor (pump, fridge, AC: about 3× inrush) → running and surge power,
// generator kVA at a power factor with a margin, fuel per hour, UPS VA, and
// how long a battery bank keeps the load running.

interface Load { id: string; name: string; w: string; n: string; motor: boolean }
interface S { pf: string; margin: string; loadPct: string; fuel: string; upsPf: string; batV: string; batAh: string; batN: string; dod: string; loads: Load[] }

const GENSET = [1, 2, 2.5, 3, 3.5, 5, 6.5, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100]
const UPS = [600, 1000, 1500, 2000, 3000, 6000, 10000, 15000, 20000]

export default function Genset() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-genset-dan-ups', () => ({
    pf: '0.8', margin: '25', loadPct: '75', fuel: '14500', upsPf: '0.9', batV: '12', batAh: '100', batN: '2', dod: '80',
    loads: [
      { id: rowId(), name: 'Lampu', w: '15', n: '10', motor: false },
      { id: rowId(), name: 'Kulkas', w: '120', n: '1', motor: true },
      { id: rowId(), name: 'Pompa air', w: '250', n: '1', motor: true },
      { id: rowId(), name: 'Komputer + router', w: '200', n: '1', motor: false },
      { id: rowId(), name: 'TV', w: '100', n: '1', motor: false },
    ],
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const run = s.loads.reduce((a, l) => a + num(l.w) * num(l.n), 0)
  const biggestMotor = Math.max(0, ...s.loads.filter((l) => l.motor).map((l) => num(l.w)))
  const surge = run + 2 * biggestMotor // the largest motor starting while the rest run
  const pf = dec(s.pf) || 0.8
  const kva = (Math.max(run * (1 + dec(s.margin) / 100), surge) / pf) / 1000
  const gen = GENSET.find((g) => g >= kva) ?? Math.ceil(kva)
  const kwLoad = (run * dec(s.loadPct)) / 100 / 1000
  const lph = 0.08 * gen + 0.26 * kwLoad // rough diesel/petrol curve, L/h
  const upsVa = (run * 1.25) / (dec(s.upsPf) || 0.9)
  const ups = UPS.find((u) => u >= upsVa) ?? Math.ceil(upsVa / 1000) * 1000
  const batWh = num(s.batV) * num(s.batAh) * num(s.batN) * (dec(s.dod) / 100) * 0.85
  const minutes = run > 0 ? (batWh / run) * 60 : 0
  const upd = (id: string, p: Partial<Load>) => setS({ ...s, loads: s.loads.map((l) => (l.id === id ? { ...l, ...p } : l)) })

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Beban yang dicadangkan', 'Loads to back up')}</p>
        {s.loads.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 text-sm">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-40 py-1`} value={l.name} onChange={(e) => upd(l.id, { name: e.target.value })} aria-label={t('Alat', 'Appliance')} />
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right`} inputMode="numeric" value={l.w} onChange={(e) => upd(l.id, { w: e.target.value })} aria-label="W" /><span>W ×</span>
            <input className={`${inputCls} h-9 max-w-16 py-1 text-right`} inputMode="numeric" value={l.n} onChange={(e) => upd(l.id, { n: e.target.value })} aria-label={t('Jumlah', 'Count')} />
            <label className="inline-flex items-center gap-1"><input type="checkbox" checked={l.motor} onChange={(e) => upd(l.id, { motor: e.target.checked })} />{t('motor', 'motor')}</label>
            <button type="button" onClick={() => setS({ ...s, loads: s.loads.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, loads: [...s.loads, { id: rowId(), name: '', w: '', n: '1', motor: false }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah alat', 'Add appliance')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Faktor daya genset', 'Generator power factor')} value={s.pf} onChange={set('pf')} />
        <Field label={t('Cadangan daya (%)', 'Headroom (%)')} value={s.margin} onChange={set('margin')} />
        <Field label={t('Rata-rata beban terpakai (%)', 'Average load used (%)')} value={s.loadPct} onChange={set('loadPct')} />
        <Field label={t('Harga BBM (Rp/L)', 'Fuel price (Rp/L)')} value={s.fuel} onChange={set('fuel')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Daya jalan', 'Running power')} value={`${fmt(run, 0)} W`} />
        <Stat label={t('Daya saat start motor', 'Starting surge')} value={`${fmt(surge, 0)} W`} sub={biggestMotor ? t(`motor terbesar ${fmt(biggestMotor, 0)} W × 3`, `largest motor ${fmt(biggestMotor, 0)} W × 3`) : t('tanpa motor', 'no motors')} />
        <Stat label={t('Genset', 'Generator')} value={`${fmt(gen, 1)} kVA`} tone="good" sub={t(`butuh ${fmt(kva, 2)} kVA`, `need ${fmt(kva, 2)} kVA`)} />
        <Stat label={t('BBM per jam', 'Fuel per hour')} value={`±${fmt(lph, 2)} L`} sub={t(`${rp(lph * num(s.fuel))}/jam`, `${rp(lph * num(s.fuel))}/h`)} />
      </Stats>
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">UPS</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Field label={t('Faktor daya UPS', 'UPS power factor')} value={s.upsPf} onChange={set('upsPf')} hint={t('line-interactive 0,6; online 0,9', 'line-interactive 0.6; online 0.9')} />
          <Field label={t('Tegangan aki (V)', 'Battery voltage (V)')} value={s.batV} onChange={set('batV')} />
          <Field label={t('Kapasitas aki (Ah)', 'Battery capacity (Ah)')} value={s.batAh} onChange={set('batAh')} />
          <Field label={t('Jumlah aki', 'Batteries')} value={s.batN} onChange={set('batN')} />
          <Field label={t('Kedalaman pakai (%)', 'Depth of discharge (%)')} value={s.dod} onChange={set('dod')} />
        </div>
        <Stats cols={3}>
          <Stat label={t('Ukuran UPS', 'UPS size')} value={`${fmt(ups, 0)} VA`} tone="good" sub={t(`butuh ${fmt(upsVa, 0)} VA`, `need ${fmt(upsVa, 0)} VA`)} />
          <Stat label={t('Energi aki terpakai', 'Usable battery energy')} value={`${fmt(batWh, 0)} Wh`} sub={t('setelah efisiensi inverter 85%', 'after 85% inverter efficiency')} />
          <Stat label={t('Lama backup', 'Backup time')} value={minutes >= 60 ? `${Math.floor(minutes / 60)} ${t('jam', 'h')} ${Math.round(minutes % 60)} ${t('mnt', 'min')}` : `${fmt(minutes, 0)} ${t('menit', 'min')}`} sub={t(`pada beban ${fmt(run, 0)} W`, `at ${fmt(run, 0)} W`)} />
        </Stats>
      </fieldset>
      <Note>{t('Lonjakan start motor diambil 3× daya pengenal untuk motor terbesar. Konsumsi BBM adalah kurva kasar genset kecil–menengah; lihat lembar data mesin untuk angka persis. Kapasitas aki turun di beban tinggi (efek Peukert), jadi waktu backup nyata bisa lebih pendek.', 'Motor inrush is taken as 3× the rating of the largest motor. Fuel use follows a rough curve for small to mid generators; check the engine datasheet for exact figures. Battery capacity drops at high load (Peukert effect), so real backup time can be shorter.')}</Note>
    </div>
  )
}
