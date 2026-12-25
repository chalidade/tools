import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { COVERS, roofGeom } from '@/tools/kalkulator-atap-dan-genteng/roof'
import { trussMembers } from './truss'

// Light-steel roof framing estimate: building size, pitch and truss spacing →
// trusses, C-channel lengths (chords, webs, bracing), battens at the cover's
// spacing, ridge cap and screws, with a rough price from unit prices. For
// gable and lean-to roofs; a hip roof needs the supplier's layout.

export default function BajaRingan() {
  const t = useT()
  const [type, setType] = useState<'pelana' | 'sandar'>('pelana')
  const [L, setL] = useState('10')
  const [W, setW] = useState('8')
  const [over, setOver] = useState('0,6')
  const [pitch, setPitch] = useState('30')
  const [spacing, setSpacing] = useState('1')
  const [panel, setPanel] = useState('1')
  const [cover, setCover] = useState('beton')
  const [stock, setStock] = useState('6')
  const [prices, setPrices] = useState({ c: '95.000', reng: '45.000', screw: '120.000' })
  const [waste, setWaste] = useState('5')
  const lean = type === 'sandar'
  const res = 1 + num(waste) / 100
  const truss = trussMembers(num(W), num(pitch), num(over), num(panel), lean)
  const count = Math.floor(num(L) / Math.max(0.5, num(spacing))) + 1
  const bracing = 0.1 * truss.total * count
  const cM = (truss.total * count + bracing) * res
  const len = num(stock) || 6
  const cBars = Math.ceil(cM / len)
  const c = COVERS.find((x) => x.id === cover)!
  const g = roofGeom({ type, length: num(L), width: num(W), overhang: num(over), pitch: num(pitch) })
  const rengSpacing = (c.rengCm || 33) / 100
  const rows = Math.ceil(g.rafter / rengSpacing) + 1
  const sides = lean ? 1 : 2
  const rengM = rows * sides * g.L * res
  const rengBars = Math.ceil(rengM / len)
  const joints = 2 * truss.webs + 4
  const screws = Math.ceil((joints * 6 * count + rows * sides * count * 2) * res)
  const anchors = count * 2
  const nok = lean ? 0 : g.L
  const cost = cBars * num(prices.c) + rengBars * num(prices.reng) + Math.ceil(screws / 1000) * num(prices.screw)

  return (
    <div className="space-y-5">
      <Segmented label={t('Bentuk atap', 'Roof shape')} value={type} onChange={setType} options={[{ value: 'pelana', label: t('Pelana', 'Gable') }, { value: 'sandar', label: t('Sandar / miring satu', 'Lean-to') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Panjang bangunan (m)', 'Building length (m)')} value={L} onChange={setL} />
        <Field label={t('Bentang / lebar (m)', 'Span / width (m)')} value={W} onChange={setW} />
        <Field label={t('Tritisan (m)', 'Overhang (m)')} value={over} onChange={setOver} />
        <Field label={t('Sudut atap (°)', 'Pitch (°)')} value={pitch} onChange={setPitch} />
        <Field label={t('Jarak kuda-kuda (m)', 'Truss spacing (m)')} value={spacing} onChange={setSpacing} hint={t('genteng beton ±1 m, metal ±1,2 m', 'concrete tile ±1 m, metal ±1.2 m')} />
        <Field label={t('Jarak titik buhul (m)', 'Panel length (m)')} value={panel} onChange={setPanel} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Penutup atap (jarak reng)', 'Roof cover (batten spacing)')}<select className={inputCls} value={cover} onChange={(e) => setCover(e.target.value)}>{COVERS.filter((x) => x.id !== 'spandek' && x.id !== 'aspal').map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])} · {x.rengCm} cm</option>)}</select></label>
        <Field label={t('Panjang batang (m)', 'Stock length (m)')} value={stock} onChange={setStock} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Kuda-kuda', 'Trusses')} value={String(count)} sub={t(`tinggi ${fmt(truss.rise, 2)} m · ${truss.panels} panel`, `rise ${fmt(truss.rise, 2)} m · ${truss.panels} panels`)} />
        <Stat label={t('Kanal C (C75)', 'C-channel (C75)')} value={t(`${cBars} batang`, `${cBars} lengths`)} sub={t(`${fmt(truss.total, 1)} m per kuda-kuda + ikatan angin`, `${fmt(truss.total, 1)} m per truss + bracing`)} />
        <Stat label={t('Reng', 'Battens')} value={t(`${rengBars} batang`, `${rengBars} lengths`)} sub={t(`${rows} baris per sisi @ ${c.rengCm} cm`, `${rows} rows per side @ ${c.rengCm} cm`)} />
        <Stat label={t('Sekrup', 'Screws')} value={fmt(screws, 0)} sub={t(`±${Math.ceil(screws / 1000)} dus isi 1.000`, `±${Math.ceil(screws / 1000)} boxes of 1,000`)} />
        <Stat label={t('Angkur ke ring balok', 'Anchors to ring beam')} value={String(anchors)} sub="dynabolt" />
        {nok > 0 && <Stat label={t('Nok / bubungan', 'Ridge cap')} value={`${fmt(nok, 1)} m`} />}
        <Stat label={t('Luas atap', 'Roof area')} value={`${fmt(g.area)} m²`} />
        <Stat label={t('Perkiraan bahan', 'Material estimate')} value={rp(cost)} sub={t('C, reng, sekrup', 'C, battens, screws')} />
      </Stats>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Harga kanal C per batang', 'C-channel price each')} value={prices.c} onChange={(v) => setPrices({ ...prices, c: v })} />
        <Field label={t('Harga reng per batang', 'Batten price each')} value={prices.reng} onChange={(v) => setPrices({ ...prices, reng: v })} />
        <Field label={t('Harga sekrup per dus', 'Screws per box')} value={prices.screw} onChange={(v) => setPrices({ ...prices, screw: v })} />
        <Field label={t('Cadangan (%)', 'Spare (%)')} value={waste} onChange={setWaste} />
      </div>
      <Note>{t('Perkiraan untuk belanja dan penawaran: tiap kuda-kuda dihitung sebagai rangka tipe Howe dengan titik buhul tiap ±1 m, ditambah 10% untuk ikatan angin. Pemasangan baja ringan sebaiknya mengikuti gambar kerja dan perhitungan aplikator bersertifikat, terutama untuk bentang di atas 10 m atau atap limasan.', 'An estimate for shopping and quotes: each truss is taken as a Howe truss with panel points about 1 m apart, plus 10% for bracing. Light-steel roofs should follow a certified installer’s shop drawings and design, especially for spans over 10 m or hip roofs.')}</Note>
    </div>
  )
}
