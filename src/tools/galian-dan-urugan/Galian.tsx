import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Earthwork: volumes of foundation trenches (trapezoid), pits and areas to
// dig or fill, turned into loose volume with the soil's swell factor (what a
// truck carries), or the loose fill to bring in for a compacted fill, and the
// number of truck loads (rit) and their cost.

type Shape = 'trench' | 'box'
interface Item {
  id: string
  shape: Shape
  name: string
  a: string
  b: string
  d: string
  len: string
  count: string
}
const SOILS: { id: string; name: [string, string]; swell: number }[] = [
  { id: 'biasa', name: ['Tanah biasa', 'Ordinary soil'], swell: 1.25 },
  { id: 'pasir', name: ['Pasir / tanah berpasir', 'Sand / sandy soil'], swell: 1.12 },
  { id: 'liat', name: ['Tanah liat / lempung', 'Clay'], swell: 1.3 },
  { id: 'cadas', name: ['Tanah cadas / berbatu', 'Hard / rocky ground'], swell: 1.5 },
]
const TRUCKS: { id: string; name: [string, string]; m3: number }[] = [
  { id: 'pickup', name: ['Pikap', 'Pickup'], m3: 1.5 },
  { id: 'colt', name: ['Colt diesel / engkel kecil', 'Small tipper'], m3: 4 },
  { id: 'engkel', name: ['Dump truck engkel', 'Single-axle dump truck'], m3: 7 },
  { id: 'tronton', name: ['Dump truck tronton', 'Tandem dump truck'], m3: 20 },
]
const vol = (i: Item) => {
  const n = Math.max(0, num(i.count) || 1)
  if (i.shape === 'trench') return ((num(i.a) + num(i.b)) / 2) * num(i.d) * num(i.len) * n
  return num(i.a) * num(i.b) * num(i.d) * n
}

export default function Galian() {
  const t = useT()
  const [mode, setMode] = useState<'cut' | 'fill'>('cut')
  const [items, setItems] = useState<Item[]>([
    { id: rowId(), shape: 'trench', name: t('Galian pondasi', 'Footing trench'), a: '0,8', b: '0,6', d: '0,8', len: '42', count: '1' },
    { id: rowId(), shape: 'box', name: t('Galian septic tank', 'Septic tank pit'), a: '2', b: '1,5', d: '1,8', len: '', count: '1' },
  ])
  const [soil, setSoil] = useState('biasa')
  const [swell, setSwell] = useState('')
  const [compact, setCompact] = useState('1,2')
  const [truck, setTruck] = useState('engkel')
  const [cap, setCap] = useState('')
  const [price, setPrice] = useState('350.000')
  const bank = items.reduce((a, i) => a + vol(i), 0)
  const s = swell ? num(swell) : SOILS.find((x) => x.id === soil)!.swell
  const loose = mode === 'cut' ? bank * s : bank * (num(compact) || 1)
  const capacity = cap ? num(cap) : TRUCKS.find((x) => x.id === truck)!.m3
  const rit = capacity > 0 ? Math.ceil(loose / capacity - 1e-9) : 0
  const upd = (id: string, patch: Partial<Item>) => setItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  return (
    <div className="space-y-5">
      <Segmented label={t('Pekerjaan', 'Work')} value={mode} onChange={setMode} options={[{ value: 'cut', label: t('Galian (buang tanah)', 'Dig (haul away)') }, { value: 'fill', label: t('Urugan (datangkan tanah)', 'Fill (bring in)') }]} />
      <div className="space-y-2">
        {items.map((i) => (
          <div key={i.id} className="grid grid-cols-2 gap-2 rounded-xl border p-3 sm:grid-cols-[1.4fr_8rem_repeat(5,minmax(0,1fr))_auto]">
            <input className={`${inputCls} col-span-2 sm:col-span-1`} value={i.name} onChange={(e) => upd(i.id, { name: e.target.value })} aria-label={t('Nama', 'Name')} />
            <select className={inputCls} value={i.shape} onChange={(e) => upd(i.id, { shape: e.target.value as Shape })} aria-label={t('Bentuk', 'Shape')}>
              <option value="trench">{t('Parit trapesium', 'Trapezoid trench')}</option>
              <option value="box">{t('Kotak / area', 'Box / area')}</option>
            </select>
            <Field label={i.shape === 'trench' ? t('Lebar atas (m)', 'Top width (m)') : t('Panjang (m)', 'Length (m)')} value={i.a} onChange={(v) => upd(i.id, { a: v })} />
            <Field label={i.shape === 'trench' ? t('Lebar bawah (m)', 'Bottom width (m)') : t('Lebar (m)', 'Width (m)')} value={i.b} onChange={(v) => upd(i.id, { b: v })} />
            <Field label={mode === 'cut' ? t('Dalam (m)', 'Depth (m)') : t('Tebal (m)', 'Thickness (m)')} value={i.d} onChange={(v) => upd(i.id, { d: v })} />
            {i.shape === 'trench' ? <Field label={t('Panjang (m)', 'Length (m)')} value={i.len} onChange={(v) => upd(i.id, { len: v })} /> : <div />}
            <Field label={t('Jumlah', 'Count')} value={i.count} onChange={(v) => upd(i.id, { count: v })} />
            <div className="flex items-end justify-between gap-2 sm:flex-col sm:items-end">
              <span className="text-xs tabular-nums text-muted-foreground">{fmt(vol(i), 2)} m³</span>
              <button type="button" onClick={() => setItems(items.filter((x) => x.id !== i.id))} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setItems([...items, { id: rowId(), shape: 'box', name: '', a: '', b: '', d: '', len: '', count: '1' }])} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah bagian', 'Add part')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {mode === 'cut' ? (
          <>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jenis tanah', 'Soil')}<select className={inputCls} value={soil} onChange={(e) => { setSoil(e.target.value); setSwell('') }}>{SOILS.map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])} ({String(x.swell).replace('.', ',')})</option>)}</select></label>
            <Field label={t('Faktor mengembang', 'Swell factor')} value={swell} onChange={setSwell} placeholder={String(s).replace('.', ',')} />
          </>
        ) : (
          <div className="col-span-2"><Field label={t('Faktor pemadatan (tanah lepas per m³ padat)', 'Compaction factor (loose per m³ compacted)')} value={compact} onChange={setCompact} hint={t('umumnya 1,15–1,3', 'usually 1.15–1.3')} /></div>
        )}
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Truk', 'Truck')}<select className={inputCls} value={truck} onChange={(e) => { setTruck(e.target.value); setCap('') }}>{TRUCKS.map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])} (±{String(x.m3).replace('.', ',')} m³)</option>)}</select></label>
        <Field label={t('Muatan per rit (m³)', 'Load per trip (m³)')} value={cap} onChange={setCap} placeholder={String(capacity).replace('.', ',')} />
        <Field label={t('Harga per rit (Rp)', 'Price per trip (Rp)')} value={price} onChange={setPrice} />
      </div>
      <Stats cols={4}>
        <Stat label={mode === 'cut' ? t('Volume galian (asli)', 'Dug volume (in place)') : t('Volume urugan (padat)', 'Fill volume (compacted)')} value={`${fmt(bank, 2)} m³`} />
        <Stat label={mode === 'cut' ? t('Volume tanah lepas', 'Loose volume') : t('Tanah urug dibeli (lepas)', 'Loose fill to buy')} value={`${fmt(loose, 2)} m³`} sub={mode === 'cut' ? `× ${fmt(s, 2)}` : `× ${fmt(num(compact), 2)}`} />
        <Stat label={t('Jumlah rit', 'Truck trips')} value={String(rit)} sub={t(`@ ${fmt(capacity, 1)} m³`, `@ ${fmt(capacity, 1)} m³`)} />
        <Stat label={t('Biaya angkut', 'Haulage cost')} value={rp(rit * num(price))} />
      </Stats>
      <Note>{t('Tanah yang digali mengembang (lebih banyak volumenya di bak truk), sedangkan tanah urug menyusut saat dipadatkan, jadi beli lebih banyak dari volume padatnya. Faktor bawaan adalah kisaran umum; muatan truk tergantung kendaraan dan izin jalan.', 'Dug soil swells (takes more room in the truck), while fill shrinks when compacted, so buy more than the compacted volume. The factors are typical; truck loads depend on the vehicle and road limits.')}</Note>
    </div>
  )
}
