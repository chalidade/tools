import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Shipment cubage: package lines (length × width × height × count, weight
// each) in cm or inches → CBM, actual weight, volumetric weight for air
// (÷6000), courier (÷5000 or ÷4000) and sea/LCL (1 CBM = 1,000 kg), the
// chargeable weight, cost at a rate, and how full 20 ft / 40 ft / 40 ft HC
// containers would be.

interface Line { id: string; name: string; l: string; w: string; h: string; n: string; kg: string }
interface S { unit: 'cm' | 'in'; mode: 'air' | 'courier5' | 'courier4' | 'sea'; rate: string; lines: Line[] }
const MODES: Record<S['mode'], [string, string, number]> = { air: ['Udara (÷6000)', 'Air (÷6000)', 6000], courier5: ['Kurir (÷5000)', 'Courier (÷5000)', 5000], courier4: ['Kurir darat (÷4000)', 'Land courier (÷4000)', 4000], sea: ['Laut / LCL (1 CBM = 1 t)', 'Sea / LCL (1 CBM = 1 t)', 1000] }
const BOXES: [string, number, number][] = [['20 ft', 33.2, 28], ['40 ft', 67.7, 58], ['40 ft HC', 76.3, 68]]

export default function Cbm() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kubikasi-cbm', () => ({ unit: 'cm', mode: 'sea', rate: '850000', lines: [
    { id: rowId(), name: 'Kardus A', l: '60', w: '40', h: '40', n: '120', kg: '18' }, { id: rowId(), name: 'Peti kayu', l: '120', w: '80', h: '90', n: '4', kg: '210' },
  ] }))
  const k = s.unit === 'cm' ? 1 : 2.54
  const rows = s.lines.map((l) => { const each = (dec(l.l) * k * dec(l.w) * k * dec(l.h) * k) / 1e6; const n = dec(l.n); return { ...l, each, cbm: each * n, kg: dec(l.kg) * n } })
  const cbm = rows.reduce((a, r) => a + r.cbm, 0), kg = rows.reduce((a, r) => a + r.kg, 0)
  const pcs = rows.reduce((a, r) => a + dec(r.n), 0)
  const div = MODES[s.mode][2]
  const vol = s.mode === 'sea' ? cbm * 1000 : (cbm * 1e6) / div
  const charge = Math.max(vol, kg)
  const rate = dec(s.rate)
  // Sea freight is quoted per W/M revenue ton: the larger of CBM and tonnes.
  const cost = s.mode === 'sea' ? Math.max(cbm, kg / 1000) * rate : charge * rate
  const upd = (id: string, key: keyof Line, v: string) => setS({ ...s, lines: s.lines.map((l) => (l.id === id ? { ...l, [key]: v } : l)) })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Satuan ukuran', 'Size unit')} value={s.unit} options={[{ value: 'cm', label: 'cm' }, { value: 'in', label: t('inci', 'inch') }]} onChange={(v) => setS({ ...s, unit: v as S['unit'] })} />
        <Segmented label={t('Moda kirim', 'Mode')} value={s.mode} options={(Object.keys(MODES) as S['mode'][]).map((m) => ({ value: m, label: t(MODES[m][0], MODES[m][1]) }))} onChange={(v) => setS({ ...s, mode: v as S['mode'] })} />
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        {s.lines.map((l, i) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input className={`${inputCls} min-w-0 flex-1 basis-28`} value={l.name} onChange={(e) => upd(l.id, 'name', e.target.value)} placeholder={t('nama', 'name')} aria-label={t('Nama', 'Name')} />
            {(['l', 'w', 'h'] as const).map((key) => <input key={key} className={`${inputCls} w-16 max-w-16 text-right`} inputMode="decimal" value={l[key]} onChange={(e) => upd(l.id, key, e.target.value)} placeholder={key.toUpperCase()} aria-label={key} />)}
            <span className="text-xs text-muted-foreground">×</span>
            <input className={`${inputCls} w-16 max-w-16 text-right`} inputMode="numeric" value={l.n} onChange={(e) => upd(l.id, 'n', e.target.value)} placeholder={t('jml', 'qty')} aria-label={t('Jumlah', 'Count')} />
            <input className={`${inputCls} w-20 max-w-20 text-right`} inputMode="decimal" value={l.kg} onChange={(e) => upd(l.id, 'kg', e.target.value)} placeholder="kg/pc" aria-label={t('Berat per koli (kg)', 'Weight each (kg)')} />
            <span className="w-24 text-right text-sm tabular-nums">{fmt(rows[i].cbm, 3)} m³</span>
            <button type="button" onClick={() => setS({ ...s, lines: s.lines.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">{t(`Panjang × lebar × tinggi (${s.unit}) × jumlah koli, berat per koli (kg)`, `Length × width × height (${s.unit}) × count, weight each (kg)`)}</p>
        <button type="button" onClick={() => setS({ ...s, lines: [...s.lines, { id: rowId(), name: '', l: '', w: '', h: '', n: '1', kg: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah koli', 'Add package')}</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Total volume', 'Total volume')} value={`${fmt(cbm, 3)} CBM`} sub={t(`${fmt(pcs, 0)} koli · ${fmt(cbm * 35.3147, 1)} ft³`, `${fmt(pcs, 0)} pcs · ${fmt(cbm * 35.3147, 1)} ft³`)} />
        <Stat label={t('Berat aktual', 'Actual weight')} value={`${fmt(kg, 1)} kg`} />
        <Stat label={t('Berat volumetrik', 'Volumetric weight')} value={`${fmt(vol, 1)} kg`} sub={s.mode === 'sea' ? '1 CBM = 1.000 kg' : `L×W×H ÷ ${div}`} />
        <Stat label={t('Berat ditagih', 'Chargeable weight')} value={`${fmt(charge, 1)} kg`} tone="good" sub={vol > kg ? t('ikut volume', 'by volume') : t('ikut berat', 'by weight')} />
      </Stats>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={s.mode === 'sea' ? t('Tarif per CBM / ton (W/M)', 'Rate per CBM / tonne (W/M)') : t('Tarif per kg', 'Rate per kg')} value={s.rate} onChange={(v) => setS({ ...s, rate: v })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Perkiraan ongkos', 'Estimated freight')} value={rp(cost)} sub={s.mode === 'sea' ? t(`${fmt(Math.max(cbm, kg / 1000), 2)} W/M`, `${fmt(Math.max(cbm, kg / 1000), 2)} W/M`) : undefined} />
        {BOXES.map(([name, nominal, usable]) => <Stat key={name} label={t(`Kontainer ${name}`, `${name} container`)} value={`${fmt((cbm / usable) * 100, 0)}%`} sub={t(`muat efektif ±${usable} dari ${nominal} CBM`, `about ${usable} of ${nominal} CBM usable`)} tone={cbm <= usable ? 'good' : 'bad'} />)}
      </Stats>
      <Note>{t('CBM = P × L × T (meter) × jumlah. Pembagi volumetrik beda tiap maskapai dan kurir (6000, 5000 atau 4000), cek ketentuannya. Muatan efektif kontainer lebih kecil dari volume dalam karena celah susunan; batas berat juga berlaku (±21–26 ton).', 'CBM = L × W × H (metres) × count. Volumetric divisors differ by airline and courier (6000, 5000 or 4000); check their terms. Usable container space is less than the inside volume because of stacking gaps; weight limits apply too (about 21–26 t).')}</Note>
    </div>
  )
}
