import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { UNITS, toM2 } from '../konversi-luas-lokal/luas'

// Spray mixing: the label gives a concentration (ml or g per litre) or a
// dose per hectare with a spray volume; the sprayer tank holds 14–17 L.

export default function Pestisida() {
  const t = useT()
  const [mode, setMode] = useState<'perL' | 'perHa'>('perL')
  const [form, setForm] = useState<'ml' | 'g'>('ml')
  const [conc, setConc] = useState('2')
  const [doseHa, setDoseHa] = useState('500')
  const [sprayHa, setSprayHa] = useState('400')
  const [tank, setTank] = useState('16')
  const [area, setArea] = useState('100')
  const [unit, setUnit] = useState('tumbak')
  const [pack, setPack] = useState('100')

  const ha = toM2(num(area), unit) / 10_000
  const tankL = Math.max(1, num(tank))
  // Product per litre of spray.
  const perL = mode === 'perL' ? num(conc) : num(sprayHa) ? num(doseHa) / num(sprayHa) : 0
  const perTank = perL * tankL
  const waterL = num(sprayHa) * ha
  const tanks = waterL / tankL
  const product = perL * waterL
  const u = form === 'ml' ? 'ml' : 'g'

  return (
    <div className="space-y-5">
      <Segmented label={t('Dosis di label', 'Label dose')} value={mode} onChange={setMode} options={[{ value: 'perL', label: t(`${u} per liter air`, `${u} per litre of water`) }, { value: 'perHa', label: t(`${u} per hektare`, `${u} per hectare`) }]} />
      <Segmented label={t('Bentuk', 'Form')} value={form} onChange={setForm} options={[{ value: 'ml', label: t('Cair (ml)', 'Liquid (ml)') }, { value: 'g', label: t('Tepung/butiran (g)', 'Powder/granules (g)') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {mode === 'perL' ? <Field label={t(`Konsentrasi (${u}/liter)`, `Concentration (${u}/litre)`)} value={conc} onChange={setConc} /> : <Field label={t(`Dosis (${u}/ha)`, `Dose (${u}/ha)`)} value={doseHa} onChange={setDoseHa} />}
        <Field label={t('Volume semprot (liter/ha)', 'Spray volume (litres/ha)')} value={sprayHa} onChange={setSprayHa} hint={t('padi umumnya 300–500 L/ha', 'rice often 300–500 L/ha')} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tangki (liter)', 'Tank (litres)')}
          <input list="tanks" className={inputCls} inputMode="decimal" value={tank} onChange={(e) => setTank(e.target.value)} />
          <datalist id="tanks"><option value="14" /><option value="15" /><option value="16" /><option value="17" /><option value="20" /></datalist>
        </label>
        <Field label={t(`Isi kemasan (${u})`, `Pack size (${u})`)} value={pack} onChange={setPack} />
        <Field label={t('Luas lahan', 'Field area')} value={area} onChange={setArea} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Satuan', 'Unit')}<select className={inputCls} value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.filter((x) => x.id !== 'km2').map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])}</option>)}</select></label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Per tangki', 'Per tank')} value={`${fmt(perTank, 1)} ${u}`} sub={t(`untuk ${fmt(tankL, 0)} L air`, `for ${fmt(tankL, 0)} L water`)} />
        <Stat label={t('Jumlah tangki', 'Tanks needed')} value={fmt(Math.ceil(tanks * 10) / 10, 1)} sub={`${fmt(waterL, 0)} L ${t('air', 'water')}`} />
        <Stat label={t('Total produk', 'Total product')} value={`${fmt(product, 0)} ${u}`} />
        <Stat label={t('Kemasan', 'Packs')} value={num(pack) ? fmt(product / num(pack), 2) : '—'} />
      </Stats>
      {perTank > 0 && <p className="rounded-xl border p-3 text-sm">{t(`Takaran praktis: ${fmt(perTank / 5, 1)} tutup botol (±5 ml) atau ${fmt(perTank / 10, 1)} sendok makan (±10 ml) per tangki. Lebih tepat pakai gelas ukur.`, `Rough measure: ${fmt(perTank / 5, 1)} bottle caps (≈5 ml) or ${fmt(perTank / 10, 1)} tablespoons (≈10 ml) per tank. A measuring cup is more accurate.`)}</p>}
      <Note>{t('Selalu ikuti dosis dan petunjuk di label kemasan, pakai sarung tangan, masker dan baju lengan panjang, jangan menyemprot melawan angin, dan perhatikan masa tunggu panen.', 'Always follow the label’s dose and directions, wear gloves, a mask and long sleeves, don’t spray into the wind, and keep the pre-harvest interval.')}</Note>
    </div>
  )
}
