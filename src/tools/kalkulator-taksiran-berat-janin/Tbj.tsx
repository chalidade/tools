import { useState } from 'react'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { useT } from '@/lib/i18n'

// Johnson–Toshach estimated fetal weight from the symphysis–fundal height:
// EFW (g) = (SFH cm − n) × 155, n by how far the head has descended; 1 cm
// is taken off the SFH when the mother weighs over 91 kg (Johnson's rule).
// Also compares SFH with gestational age (McDonald: cm ≈ weeks ± 2).

type Station = 'neg' | 'notpap' | 'pap'
const N: Record<Station, number> = { neg: 13, notpap: 12, pap: 11 }
export const johnson = (sfh: number, n: number, heavy: boolean) => (sfh - (heavy ? 1 : 0) - n) * 155

export default function Tbj() {
  const t = useT()
  const [sfh, setSfh] = useState('32')
  const [st, setSt] = useState<Station>('notpap')
  const [mw, setMw] = useState('')
  const [ga, setGa] = useState('')
  const cm = dec(sfh)
  const heavy = dec(mw) > 91
  const g = johnson(cm, N[st], heavy)
  const weeks = dec(ga)
  const ok = cm >= 15 && cm <= 50
  const OPTS: { v: Station; a: string; b: string; d: [string, string] }[] = [
    { v: 'notpap', a: 'Kepala belum masuk PAP', b: 'Head not yet engaged', d: ['n = 12 (dipakai di buku ajar kebidanan Indonesia)', 'n = 12 (as taught in Indonesian midwifery texts)'] },
    { v: 'pap', a: 'Kepala sudah masuk PAP', b: 'Head engaged', d: ['n = 11', 'n = 11'] },
    { v: 'neg', a: 'Stasiun negatif (rumus asli)', b: 'Negative station (original)', d: ['n = 13; asli: 13 stasiun −, 12 stasiun 0, 11 stasiun +', 'n = 13; original: 13 station −, 12 station 0, 11 station +'] },
  ]
  const band = g < 2500 ? { tone: 'bad' as const, l: t('Perkiraan < 2.500 g: waspadai berat lahir rendah / pertumbuhan terhambat', 'Under 2,500 g: watch for low birth weight / growth restriction') } : g > 4000 ? { tone: 'bad' as const, l: t('Perkiraan > 4.000 g: waspadai makrosomia', 'Over 4,000 g: watch for macrosomia') } : { tone: 'good' as const, l: t('Dalam kisaran 2.500–4.000 g', 'Within 2,500–4,000 g') }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Tinggi fundus uteri (cm)', 'Symphysis–fundal height (cm)')} value={sfh} onChange={setSfh} hint={t('Diukur dengan pita ukur dari tepi atas simfisis', 'Tape measure from the top of the symphysis')} />
        <Field label={t('Berat badan ibu (kg, opsional)', 'Mother’s weight (kg, optional)')} value={mw} onChange={setMw} hint={t('> 91 kg: TFU dikurangi 1 cm', '> 91 kg: subtract 1 cm')} />
        <Field label={t('Usia kehamilan (minggu, opsional)', 'Gestational age (weeks, optional)')} value={ga} onChange={setGa} />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {OPTS.map((o) => <button key={o.v} type="button" onClick={() => setSt(o.v)} className={`rounded-xl border p-3 text-left ${st === o.v ? 'border-transparent bg-brand-fill text-brand-ink' : 'hover:bg-muted'}`}><p className="text-sm font-medium">{t(o.a, o.b)}</p><p className="text-xs opacity-80">{t(...o.d)}</p></button>)}
      </div>
      {!ok ? <Warn>{t('Rumus ini dipakai untuk TFU sekitar 20–45 cm (trimester ketiga).', 'This formula is for SFH of about 20–45 cm (third trimester).')}</Warn> : (
        <>
          <Stats cols={3}>
            <Stat label={t('Taksiran berat janin', 'Estimated fetal weight')} value={`${fmt(g, 0)} g`} sub={`(${fmt(cm, 1)}${heavy ? ' − 1' : ''} − ${N[st]}) × 155`} tone={band.tone} />
            <Stat label={t('Rentang ±15%', 'Range ±15%')} value={`${fmt(g * 0.85, 0)}–${fmt(g * 1.15, 0)} g`} sub={t('Akurasi perabaan terbatas', 'Palpation accuracy is limited')} />
            {weeks > 0 ? <Stat label={t('TFU vs usia kehamilan', 'SFH vs gestational age')} value={`${fmt(cm - weeks, 1)} cm`} sub={Math.abs(cm - weeks) > 2 ? t(`Selisih > 2 cm dari ${fmt(weeks, 0)} minggu: pertimbangkan USG`, `More than 2 cm from ${fmt(weeks, 0)} weeks: consider ultrasound`) : t('Sesuai (± 2 cm, usia 20–36 mgg)', 'Consistent (± 2 cm, 20–36 wk)')} tone={Math.abs(cm - weeks) > 2 ? 'bad' : 'good'} /> : <Stat label={t('Perkiraan usia dari TFU', 'Age implied by SFH')} value={`± ${fmt(cm, 0)} ${t('minggu', 'weeks')}`} sub={t('McDonald, berlaku 20–36 minggu', 'McDonald, valid at 20–36 weeks')} />}
          </Stats>
          <p className={`text-sm font-medium ${band.tone === 'bad' ? 'text-red-500' : 'text-emerald-600'}`}>{band.l}</p>
          <Note>{t('Hasil dipengaruhi obesitas, cairan ketuban berlebih, kehamilan kembar, mioma dan cara mengukur. Ukur dengan kandung kemih kosong, ibu berbaring, dan catat di grafik TFU; konfirmasi dengan USG bila meragukan.', 'Results are affected by obesity, excess amniotic fluid, twins, fibroids and technique. Measure with an empty bladder, mother lying down, and plot on the SFH chart; confirm with ultrasound when in doubt.')}</Note>
        </>
      )}
      <MedDisclaimer source="Johnson RW, Toshach CE. Estimation of fetal weight using longitudinal mensuration. Am J Obstet Gynecol 1954;68:891–6; Johnson RW. Calculations in estimating fetal weight. Am J Obstet Gynecol 1957;74:929; Buku Acuan Asuhan Kebidanan (n = 12/11 menurut penurunan kepala)." />
    </div>
  )
}
