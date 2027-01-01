import { Field, Note, Stat, Stats, dec, fmt, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Stripping ratio for an open-pit coal block: overburden volume (bank m³)
// and coal tonnes, or coal volume with its density → SR in bcm per tonne;
// with the OB removal cost, coal getting and hauling cost and the selling
// price → cost and margin per tonne and the break-even stripping ratio.

interface S { mode: 'ton' | 'vol'; ob: string; coal: string; coalVol: string; dens: string; obCost: string; coalCost: string; price: string; royalty: string }

export default function StrippingRatio() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-stripping-ratio', () => ({ mode: 'ton', ob: '1200000', coal: '200000', coalVol: '154000', dens: '1.3', obCost: '28000', coalCost: '95000', price: '850000', royalty: '10' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const tons = s.mode === 'ton' ? dec(s.coal) : dec(s.coalVol) * dec(s.dens)
  const ob = dec(s.ob)
  const sr = tons ? ob / tons : 0
  const netPrice = dec(s.price) * (1 - dec(s.royalty) / 100)
  const costT = sr * dec(s.obCost) + dec(s.coalCost)
  const margin = netPrice - costT
  const beSr = dec(s.obCost) ? (netPrice - dec(s.coalCost)) / dec(s.obCost) : 0

  return (
    <div className="space-y-5">
      <Segmented label={t('Data batubara', 'Coal data')} value={s.mode} options={[{ value: 'ton', label: t('tonase', 'tonnes') }, { value: 'vol', label: t('volume × densitas', 'volume × density') }]} onChange={(v) => setS({ ...s, mode: v as S['mode'] })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Volume overburden (BCM)', 'Overburden volume (BCM)')} value={s.ob} onChange={set('ob')} />
        {s.mode === 'ton' ? <Field label={t('Batubara (ton)', 'Coal (tonnes)')} value={s.coal} onChange={set('coal')} /> : <>
          <Field label={t('Volume batubara (m³ asli)', 'Coal volume (bank m³)')} value={s.coalVol} onChange={set('coalVol')} />
          <Field label={t('Densitas batubara (t/m³)', 'Coal density (t/m³)')} value={s.dens} onChange={set('dens')} hint="1,25–1,45" />
        </>}
      </div>
      <Stats cols={3}>
        <Stat label="Stripping ratio" value={`${fmt(sr, 2)} : 1`} sub={t('BCM tanah penutup per ton batubara', 'BCM of overburden per tonne of coal')} />
        <Stat label={t('Batubara', 'Coal')} value={`${fmt(tons, 0)} t`} />
        <Stat label={t('Overburden', 'Overburden')} value={`${fmt(ob, 0)} BCM`} />
      </Stats>
      <p className="text-sm font-medium">{t('Ekonomi per ton', 'Economics per tonne')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Biaya kupas OB (Rp/BCM)', 'OB removal cost (Rp/BCM)')} value={s.obCost} onChange={set('obCost')} />
        <Field label={t('Biaya gali & angkut batubara (Rp/t)', 'Coal mining & haul cost (Rp/t)')} value={s.coalCost} onChange={set('coalCost')} />
        <Field label={t('Harga jual (Rp/t)', 'Selling price (Rp/t)')} value={s.price} onChange={set('price')} />
        <Field label={t('Royalti & pungutan (%)', 'Royalty & levies (%)')} value={s.royalty} onChange={set('royalty')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Biaya per ton', 'Cost per tonne')} value={rp(costT)} sub={t(`kupas ${rp(sr * dec(s.obCost))} + batubara ${rp(dec(s.coalCost))}`, `stripping ${rp(sr * dec(s.obCost))} + coal ${rp(dec(s.coalCost))}`)} />
        <Stat label={t('Margin per ton', 'Margin per tonne')} value={rp(margin)} tone={margin >= 0 ? 'good' : 'bad'} />
        <Stat label={t('Total margin blok', 'Block margin')} value={rp(margin * tons)} tone={margin >= 0 ? 'good' : 'bad'} />
        <Stat label={t('SR impas (break-even)', 'Break-even SR')} value={`${fmt(beSr, 2)} : 1`} tone={sr <= beSr ? 'good' : 'bad'} sub={sr <= beSr ? t('blok ini masih untung', 'this block is profitable') : t('di atas impas: rugi', 'above break-even: a loss')} />
      </Stats>
      <Note>{t('SR = volume tanah penutup (BCM) ÷ tonase batubara. SR impas = (harga bersih − biaya batubara per ton) ÷ biaya kupas per BCM. Angka contoh hanya gambaran; pakai biaya kontraktor dan harga jual yang berlaku.', 'SR = overburden volume (BCM) ÷ coal tonnes. Break-even SR = (net price − coal cost per tonne) ÷ stripping cost per BCM. Sample figures are illustrative; use your contractor rates and current selling price.')}</Note>
    </div>
  )
}
