import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Live-weight estimates from a tape measure. Chest girth (lingkar dada, LD)
// behind the front legs; body length (panjang badan, PB) from the point of
// the shoulder to the pin bone. Formulas as used in Indonesian extension:
//   Schoorl     BB = (LD + 22)² / 100
//   Smith       BB = (LD + 18)² / 100
//   Winter      BB = LD² × PB / 10 815,15
//   Lambourne   BB = LD² × PB / 10 840   (goats and sheep)

type Kind = 'cattle' | 'goat'

export default function BobotTernak() {
  const t = useT()
  const [kind, setKind] = useState<Kind>('cattle')
  const [ld, setLd] = useState('160')
  const [pb, setPb] = useState('130')
  const [price, setPrice] = useState('')
  const L = num(ld)
  const P = num(pb)

  const est =
    kind === 'cattle'
      ? [
          { name: 'Schoorl', v: L ? (L + 22) ** 2 / 100 : 0, note: t('LD saja, sapi lokal Indonesia', 'girth only, Indonesian cattle') },
          { name: 'Smith', v: L ? (L + 18) ** 2 / 100 : 0, note: t('LD saja', 'girth only') },
          { name: 'Winter', v: L && P ? (L * L * P) / 10_815.15 : 0, note: t('LD dan PB', 'girth and length') },
        ]
      : [
          { name: 'Lambourne', v: L && P ? (L * L * P) / 10_840 : 0, note: t('LD dan PB, kambing/domba', 'girth and length, goats/sheep') },
          { name: 'Schoorl', v: L ? (L + 22) ** 2 / 100 : 0, note: t('cenderung terlalu tinggi untuk kambing', 'tends to overestimate goats') },
        ]
  const main = est[0].v
  const avg = est.filter((e) => e.v).reduce((a, e, _, arr) => a + e.v / arr.length, 0)

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Ternak', 'Animal')}
        value={kind}
        onChange={(v) => {
          setKind(v)
          if (v === 'goat') {
            setLd('70')
            setPb('60')
          } else {
            setLd('160')
            setPb('130')
          }
        }}
        options={[{ value: 'cattle', label: t('Sapi / kerbau', 'Cattle / buffalo') }, { value: 'goat', label: t('Kambing / domba', 'Goat / sheep') }]}
      />
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('Lingkar dada (cm)', 'Chest girth (cm)')} value={ld} onChange={setLd} />
        <Field label={t('Panjang badan (cm)', 'Body length (cm)')} value={pb} onChange={setPb} />
        <Field label={t('Harga per kg hidup (opsional)', 'Price per kg live (optional)')} value={price} onChange={setPrice} />
      </div>
      <Stats cols={3}>
        <Stat label={t(`Taksiran (${est[0].name})`, `Estimate (${est[0].name})`)} value={`${fmt(main, 0)} kg`} />
        <Stat label={t('Rata-rata rumus', 'Average of formulas')} value={`${fmt(avg, 0)} kg`} />
        {num(price) > 0 && <Stat label={t('Perkiraan harga', 'Estimated value')} value={rp(main * num(price))} />}
      </Stats>
      <ul className="divide-y rounded-xl border text-sm">
        {est.map((e) => <li key={e.name} className="flex justify-between p-3"><span><b>{e.name}</b> <span className="text-muted-foreground">· {e.note}</span></span><span className="tabular-nums">{e.v ? `${fmt(e.v, 1)} kg` : '—'}</span></li>)}
      </ul>
      <Note>{t('Ukur saat ternak berdiri tegak di tanah datar. Lingkar dada: pita melingkar tepat di belakang kaki depan. Panjang badan: dari bongkol bahu sampai tulang duduk. Taksiran bisa meleset 5–10%; timbangan tetap paling akurat.', 'Measure with the animal standing square on level ground. Girth: tape right behind the front legs. Length: point of shoulder to pin bone. Estimates can be 5–10% off; a scale is still the most accurate.')}</Note>
    </div>
  )
}
