import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Paving and block walls: an area → paving blocks by shape, the sand bed
// and the kerbs round the edge; or a wall → concrete blocks (batako) or
// bricks with an estimate of mortar. Counts per m² are typical and editable.

const PAVERS: { id: string; name: [string, string]; perM2: number }[] = [
  { id: 'holland', name: ['Holland / bata 21 × 10,5 cm', 'Rectangle 21 × 10.5 cm'], perM2: 44 },
  { id: 'cacing', name: ['Cacing / uni-paving', 'Zigzag (uni)'], perM2: 40 },
  { id: 'hexa', name: ['Segi enam (hexagon)', 'Hexagon'], perM2: 35 },
  { id: 'uskup', name: ['Topi uskup', 'Bishop’s hat'], perM2: 26 },
  { id: 'grass', name: ['Grass block 40 × 40 cm', 'Grass block 40 × 40 cm'], perM2: 6.25 },
]
const BLOCKS: { id: string; name: [string, string]; perM2: number; cement: number; sand: number }[] = [
  { id: 'batako', name: ['Batako 40 × 20 × 10 cm', 'Concrete block 40 × 20 × 10 cm'], perM2: 12.5, cement: 7, sand: 0.03 },
  { id: 'batako-press', name: ['Batako press 36 × 18 cm', 'Pressed block 36 × 18 cm'], perM2: 15, cement: 7.5, sand: 0.032 },
  { id: 'roster', name: ['Roster / loster 20 × 20 cm', 'Breeze block 20 × 20 cm'], perM2: 25, cement: 9, sand: 0.035 },
]

export default function Paving() {
  const t = useT()
  const [mode, setMode] = useState<'paving' | 'wall'>('paving')
  const [L, setL] = useState('8')
  const [W, setW] = useState('5')
  const [paver, setPaver] = useState('holland')
  const [per, setPer] = useState('')
  const [bed, setBed] = useState('5')
  const [kerbs, setKerbs] = useState(true)
  const [kerbLen, setKerbLen] = useState('40')
  const [price, setPrice] = useState('')
  const [waste, setWaste] = useState('5')
  const [wallL, setWallL] = useState('10')
  const [wallH, setWallH] = useState('2')
  const [open, setOpen] = useState('0')
  const [block, setBlock] = useState('batako')
  const res = 1 + num(waste) / 100

  const area = num(L) * num(W)
  const p = PAVERS.find((x) => x.id === paver)!
  const perM2 = per ? num(per) : p.perM2
  const pcs = Math.ceil(area * perM2 * res)
  const sand = area * (num(bed) / 100) * res
  const perim = 2 * (num(L) + num(W))
  const kerbPcs = kerbs ? Math.ceil((perim / (num(kerbLen) / 100 || 0.4)) * res) : 0

  const b = BLOCKS.find((x) => x.id === block)!
  const wallArea = Math.max(0, num(wallL) * num(wallH) - num(open))
  const bPer = per ? num(per) : b.perM2
  const blocks = Math.ceil(wallArea * bPer * res)

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Calculate')} value={mode} onChange={(v) => { setMode(v); setPer('') }} options={[{ value: 'paving', label: t('Paving halaman', 'Paving') }, { value: 'wall', label: t('Dinding batako / roster', 'Block wall') }]} />
      {mode === 'paving' ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Panjang area (m)', 'Area length (m)')} value={L} onChange={setL} />
            <Field label={t('Lebar area (m)', 'Area width (m)')} value={W} onChange={setW} />
            <label className="col-span-2 space-y-1 text-xs font-medium text-muted-foreground">{t('Jenis paving', 'Paver shape')}<select className={inputCls} value={paver} onChange={(e) => { setPaver(e.target.value); setPer('') }}>{PAVERS.map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])} · ±{String(x.perM2).replace('.', ',')}/m²</option>)}</select></label>
            <Field label={t('Isi per m²', 'Pieces per m²')} value={per} onChange={setPer} placeholder={String(perM2).replace('.', ',')} />
            <Field label={t('Tebal pasir alas (cm)', 'Sand bed (cm)')} value={bed} onChange={setBed} />
            <Field label={t('Cadangan (%)', 'Spare (%)')} value={waste} onChange={setWaste} />
            <Field label={t('Harga per buah (Rp, opsional)', 'Price each (Rp, optional)')} value={price} onChange={setPrice} />
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={kerbs} onChange={(e) => setKerbs(e.target.checked)} />{t('Pakai kanstin di keliling', 'Kerbs round the edge')}</label>
            {kerbs && <div className="w-36"><Field label={t('Panjang kanstin (cm)', 'Kerb length (cm)')} value={kerbLen} onChange={setKerbLen} /></div>}
          </div>
          <Stats cols={4}>
            <Stat label={t('Luas', 'Area')} value={`${fmt(area)} m²`} />
            <Stat label={t('Paving', 'Pavers')} value={t(`${fmt(pcs, 0)} buah`, `${fmt(pcs, 0)} pcs`)} sub={num(price) ? rp(pcs * num(price)) : undefined} />
            <Stat label={t('Pasir alas', 'Bedding sand')} value={`${fmt(sand, 2)} m³`} />
            {kerbs && <Stat label={t('Kanstin', 'Kerbs')} value={t(`${kerbPcs} buah`, `${kerbPcs} pcs`)} sub={t(`keliling ${fmt(perim, 1)} m`, `perimeter ${fmt(perim, 1)} m`)} />}
          </Stats>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Panjang dinding (m)', 'Wall length (m)')} value={wallL} onChange={setWallL} />
            <Field label={t('Tinggi dinding (m)', 'Wall height (m)')} value={wallH} onChange={setWallH} />
            <Field label={t('Luas bukaan (m²)', 'Openings (m²)')} value={open} onChange={setOpen} />
            <Field label={t('Cadangan (%)', 'Spare (%)')} value={waste} onChange={setWaste} />
            <label className="col-span-2 space-y-1 text-xs font-medium text-muted-foreground">{t('Jenis bata', 'Block')}<select className={inputCls} value={block} onChange={(e) => { setBlock(e.target.value); setPer('') }}>{BLOCKS.map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])}</option>)}</select></label>
            <Field label={t('Isi per m²', 'Pieces per m²')} value={per} onChange={setPer} placeholder={String(bPer).replace('.', ',')} />
          </div>
          <Stats cols={4}>
            <Stat label={t('Luas dinding', 'Wall area')} value={`${fmt(wallArea)} m²`} />
            <Stat label={t('Batako / roster', 'Blocks')} value={t(`${fmt(blocks, 0)} buah`, `${fmt(blocks, 0)} pcs`)} />
            <Stat label={t('Semen (perkiraan)', 'Cement (estimate)')} value={t(`${Math.ceil((wallArea * b.cement * res) / 50)} sak`, `${Math.ceil((wallArea * b.cement * res) / 50)} bags`)} sub={`${fmt(wallArea * b.cement * res, 0)} kg`} />
            <Stat label={t('Pasir (perkiraan)', 'Sand (estimate)')} value={`${fmt(wallArea * b.sand * res, 2)} m³`} />
          </Stats>
          <p className="text-sm text-muted-foreground">{t('Untuk bata merah, hebel, plesteran dan acian pakai Kalkulator Bahan Bangunan.', 'For red brick, AAC blocks, plaster and skim coat, use the Building Materials calculator.')}</p>
        </>
      )}
      <Note>{t('Isi per m² tiap pabrik berbeda sedikit karena ukuran dan nat; cek brosur. Semen dan pasir untuk dinding batako adalah perkiraan untuk adukan 1:5 dengan siar ±1,5 cm.', 'Pieces per m² differ slightly by maker because of size and joints; check the sheet. Cement and sand for block walls are estimates for a 1:5 mortar with ±1.5 cm joints.')}</Note>
    </div>
  )
}
