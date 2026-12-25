import { useState } from 'react'
import { Field, Note, Stat, Stats, Warn, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { COVERS, roofGeom, type RoofType } from './roof'

// Roof calculator: building size, overhang and pitch → ridge height, rafter
// (kaso) length, true roof area, and the cover count for clay, concrete,
// ceramic or metal tiles, metal sheets or shingles, with ridge tiles, kaso
// and reng (battens) at the cover's spacing.

export default function Atap() {
  const t = useT()
  const [type, setType] = useState<RoofType>('pelana')
  const [length, setLength] = useState('10')
  const [width, setWidth] = useState('8')
  const [over, setOver] = useState('0,6')
  const [pitch, setPitch] = useState('30')
  const [cover, setCover] = useState('beton')
  const [perM2, setPerM2] = useState('')
  const [reserve, setReserve] = useState('5')
  const [kasoCm, setKasoCm] = useState('50')
  const c = COVERS.find((x) => x.id === cover)!
  const g = roofGeom({ type, length: num(length), width: num(width), overhang: num(over), pitch: num(pitch) })
  const res = 1 + num(reserve) / 100
  const per = perM2 ? num(perM2) : c.perM2
  const sheetLen = g.rafter + 0.1
  const sheets = cover === 'spandek' ? Math.ceil(((type === 'sandar' ? 1 : 2) * (g.L / 0.75)) * res) : 0
  const count = cover === 'spandek' ? sheets : Math.ceil(g.area * per * res)
  const ridgeLen = g.ridge + g.hip * g.hips
  const ridgeTiles = Math.ceil(ridgeLen * c.ridgePerM * res)
  const sides = type === 'sandar' ? 1 : 2
  const kasoCount = type === 'limasan' ? Math.ceil(g.area / (g.rafter * (num(kasoCm) / 100))) : sides * (Math.floor(g.L / (num(kasoCm) / 100)) + 1)
  const kasoM = type === 'limasan' ? g.area / (num(kasoCm) / 100) : kasoCount * g.rafter
  const rengM = c.rengCm ? g.area / (c.rengCm / 100) : 0
  const unit = t(c.unit[0], c.unit[1])

  return (
    <div className="space-y-5">
      <Segmented label={t('Bentuk atap', 'Roof shape')} value={type} onChange={setType} options={[{ value: 'pelana', label: t('Pelana', 'Gable') }, { value: 'limasan', label: t('Limasan', 'Hip') }, { value: 'sandar', label: t('Sandar / miring satu', 'Lean-to') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Panjang bangunan (m)', 'Building length (m)')} value={length} onChange={setLength} />
        <Field label={t('Lebar bangunan (m)', 'Building width (m)')} value={width} onChange={setWidth} />
        <Field label={t('Tritisan / overstek (m)', 'Overhang (m)')} value={over} onChange={setOver} />
        <Field label={t('Sudut atap (°)', 'Pitch (°)')} value={pitch} onChange={setPitch} />
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">{t('Penutup atap', 'Roof cover')}
          <select className={inputCls} value={cover} onChange={(e) => { setCover(e.target.value); setPerM2('') }}>{COVERS.map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])}</option>)}</select>
        </label>
        {cover !== 'spandek' && <Field label={t(`Isi per m² (${unit})`, `Per m² (${unit})`)} value={perM2} onChange={setPerM2} placeholder={String(c.perM2).replace('.', ',')} hint={t('lihat brosur merek', 'see the brand sheet')} />}
        <Field label={t('Cadangan (%)', 'Spare (%)')} value={reserve} onChange={setReserve} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas atap (miring)', 'Roof area (sloped)')} value={`${fmt(g.area)} m²`} sub={t(`denah ${fmt(g.plan)} m²`, `plan ${fmt(g.plan)} m²`)} />
        <Stat label={t('Tinggi kuda-kuda', 'Ridge height')} value={`${fmt(g.rise, 2)} m`} />
        <Stat label={t('Panjang kaso (sisi miring)', 'Rafter length')} value={`${fmt(g.rafter, 2)} m`} />
        <Stat label={t('Bubungan', 'Ridge')} value={`${fmt(ridgeLen, 2)} m`} sub={g.hips ? t(`nok ${fmt(g.ridge, 2)} + jurai 4 × ${fmt(g.hip, 2)}`, `ridge ${fmt(g.ridge, 2)} + 4 hips × ${fmt(g.hip, 2)}`) : undefined} />
      </Stats>
      {num(pitch) < c.minPitch && <Warn>{t(`Sudut ${pitch}° di bawah kemiringan minimum ${c.minPitch}° yang umum untuk penutup ini; air hujan bisa merembes.`, `${pitch}° is below the usual ${c.minPitch}° minimum for this cover; rain may seep in.`)}</Warn>}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs text-muted-foreground"><tr><th className="p-2">{t('Bahan', 'Material')}</th><th className="p-2 text-right">{t('Jumlah', 'Quantity')}</th><th className="p-2">{t('Keterangan', 'Notes')}</th></tr></thead>
          <tbody className="divide-y tabular-nums">
            <tr><td className="p-2">{t(c.name[0], c.name[1])}</td><td className="p-2 text-right font-semibold">{fmt(count, 0)} {unit}</td><td className="p-2 text-xs text-muted-foreground">{cover === 'spandek' ? t(`panjang lembar ±${fmt(sheetLen, 2)} m (kaso + 10 cm)`, `sheet length ±${fmt(sheetLen, 2)} m (rafter + 10 cm)`) : t(`${fmt(per, 1)}/m² + cadangan ${reserve}%`, `${fmt(per, 1)}/m² + ${reserve}% spare`)}</td></tr>
            <tr><td className="p-2">{t('Genteng bubungan / nok', 'Ridge tiles / caps')}</td><td className="p-2 text-right font-semibold">{fmt(ridgeTiles, 0)} {cover === 'spandek' ? t('lembar', 'pcs') : t('buah', 'pcs')}</td><td className="p-2 text-xs text-muted-foreground">{fmt(c.ridgePerM, 1)}/m</td></tr>
            {cover !== 'spandek' && <tr><td className="p-2">{t('Kaso', 'Rafters')}</td><td className="p-2 text-right font-semibold">{fmt(kasoM * res, 1)} m</td><td className="p-2 text-xs text-muted-foreground">{t(`±${kasoCount} batang, jarak ${kasoCm} cm`, `±${kasoCount} pieces, ${kasoCm} cm apart`)}</td></tr>}
            {c.rengCm > 0 && cover !== 'spandek' && <tr><td className="p-2">{t('Reng', 'Battens')}</td><td className="p-2 text-right font-semibold">{fmt(rengM * res, 1)} m</td><td className="p-2 text-xs text-muted-foreground">{t(`jarak ${c.rengCm} cm sesuai penutup`, `${c.rengCm} cm apart for this cover`)}</td></tr>}
            {cover === 'spandek' && <tr><td className="p-2">{t('Gording', 'Purlins')}</td><td className="p-2 text-right font-semibold">{fmt((g.area / 1) * res, 1)} m</td><td className="p-2 text-xs text-muted-foreground">{t('jarak ±1 m', '±1 m apart')}</td></tr>}
            <tr><td className="p-2">{t('Lisplang', 'Fascia')}</td><td className="p-2 text-right font-semibold">{fmt((g.eaves + g.gableEdge / 2) * res, 1)} m</td><td className="p-2 text-xs text-muted-foreground">{t('keliling tepi atap', 'roof edge length')}</td></tr>
          </tbody>
        </table>
      </div>
      {cover !== 'spandek' && <div className="w-40"><Field label={t('Jarak kaso (cm)', 'Rafter spacing (cm)')} value={kasoCm} onChange={setKasoCm} /></div>}
      <Note>{t('Luas atap miring = luas denah (termasuk tritisan) ÷ cos sudut. Isi per m², jarak reng dan kemiringan minimum berbeda tiap merek; angka bawaan adalah kisaran umum. Untuk rangka baja ringan, pakai Kalkulator Rangka Baja Ringan.', 'Sloped area = plan area (with overhang) ÷ cos pitch. Count per m², batten spacing and minimum pitch differ by brand; the defaults are typical ranges. For light-steel trusses, use the Light Steel Truss calculator.')}</Note>
    </div>
  )
}
