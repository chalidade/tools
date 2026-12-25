import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Ideal life cover (uang pertanggungan): what the family would need if the
// earner died — income replaced for the years they depend on it (grown with
// inflation, discounted at a safe return), debts paid off, children's
// education and final expenses — minus savings and cover already owned.
// The quick rule (10× yearly income) is shown alongside.

/** Present value of a yearly amount that grows by g, for n years, discounted at r. */
function growingAnnuityPv(amount: number, n: number, g: number, r: number) {
  if (n <= 0) return 0
  if (Math.abs(r - g) < 1e-9) return (amount * n) / (1 + r)
  return (amount / (r - g)) * (1 - ((1 + g) / (1 + r)) ** n)
}

export default function UangPertanggungan() {
  const t = useT()
  const [method, setMethod] = useState<'needs' | 'quick'>('needs')
  const [income, setIncome] = useState('10.000.000')
  const [share, setShare] = useState('70')
  const [years, setYears] = useState('15')
  const [infl, setInfl] = useState('4')
  const [ret, setRet] = useState('6')
  const [debt, setDebt] = useState('350.000.000')
  const [edu, setEdu] = useState('400.000.000')
  const [final, setFinal] = useState('50.000.000')
  const [emergency, setEmergency] = useState('6')
  const [savings, setSavings] = useState('100.000.000')
  const [existing, setExisting] = useState('200.000.000')

  const yearly = num(income) * 12
  const need = (yearly * num(share)) / 100
  const incomePv = growingAnnuityPv(need, num(years), num(infl) / 100, num(ret) / 100)
  const emerg = num(income) * num(emergency)
  const gross = incomePv + num(debt) + num(edu) + num(final) + emerg
  const gap = Math.max(0, gross - num(savings) - num(existing))
  const quick = yearly * 10
  const quickGap = Math.max(0, quick - num(existing))
  const parts: [string, number][] = [
    [t('Pengganti penghasilan', 'Income replacement'), incomePv],
    [t('Pelunasan utang', 'Debts'), num(debt)],
    [t('Dana pendidikan anak', 'Children’s education'), num(edu)],
    [t('Biaya duka & lain-lain', 'Final expenses'), num(final)],
    [t('Dana darurat', 'Emergency fund'), emerg],
  ]
  const max = Math.max(...parts.map((p) => p[1]), 1)

  return (
    <div className="space-y-5">
      <Segmented label={t('Metode', 'Method')} value={method} onChange={setMethod} options={[{ value: 'needs', label: t('Analisis kebutuhan', 'Needs analysis') }, { value: 'quick', label: t('Cepat: 10× penghasilan', 'Quick: 10× income') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Penghasilan per bulan (Rp)', 'Monthly income (Rp)')} value={income} onChange={setIncome} />
        <Field label={t('Polis jiwa yang sudah ada (Rp)', 'Existing life cover (Rp)')} value={existing} onChange={setExisting} />
        {method === 'needs' && (
          <>
            <Field label={t('Porsi untuk keluarga (%)', 'Share the family needs (%)')} value={share} onChange={setShare} hint={t('Penghasilan dikurangi kebutuhan pribadi tertanggung', 'Income minus the insured’s own spending')} />
            <Field label={t('Lama dibutuhkan (tahun)', 'Years needed')} value={years} onChange={setYears} hint={t('Mis. sampai anak bungsu mandiri', 'E.g. until the youngest is independent')} />
            <Field label={t('Inflasi biaya hidup (%/th)', 'Living-cost inflation (%/yr)')} value={infl} onChange={setInfl} />
            <Field label={t('Imbal hasil dana UP (%/th)', 'Return on the payout (%/yr)')} value={ret} onChange={setRet} />
            <Field label={t('Sisa utang (KPR, kendaraan, dll.)', 'Outstanding debts (mortgage, car…)')} value={debt} onChange={setDebt} />
            <Field label={t('Dana pendidikan anak (Rp)', 'Children’s education (Rp)')} value={edu} onChange={setEdu} />
            <Field label={t('Biaya duka & lain-lain (Rp)', 'Final expenses (Rp)')} value={final} onChange={setFinal} />
            <Field label={t('Dana darurat (bulan penghasilan)', 'Emergency fund (months of income)')} value={emergency} onChange={setEmergency} />
            <Field label={t('Tabungan & investasi yang bisa dipakai', 'Savings & investments available')} value={savings} onChange={setSavings} />
          </>
        )}
      </div>
      {method === 'needs' ? (
        <>
          <Stats cols={3}>
            <Stat label={t('Total kebutuhan', 'Total need')} value={rp(gross)} />
            <Stat label={t('Dikurangi aset & polis', 'Less assets & cover')} value={rp(num(savings) + num(existing))} />
            <Stat label={t('UP jiwa yang perlu ditambah', 'Extra life cover needed')} value={rp(gap)} tone={gap > 0 ? 'bad' : 'good'} sub={t(`≈ ${fmt(gap / Math.max(1, yearly), 1)}× penghasilan setahun`, `≈ ${fmt(gap / Math.max(1, yearly), 1)}× yearly income`)} />
          </Stats>
          <div className="space-y-1.5">
            {parts.map(([l, v]) => (
              <div key={l} className="grid grid-cols-[10rem_1fr_auto] items-center gap-2 text-sm">
                <span className="text-muted-foreground">{l}</span>
                <span className="h-2.5 rounded-full bg-muted"><span className="block h-full rounded-full bg-brand-fill" style={{ width: `${(v / max) * 100}%` }} /></span>
                <span className="tabular-nums">{rp(v)}</span>
              </div>
            ))}
          </div>
          <Note>{t(`Pengganti penghasilan: ${rp(need)} setahun selama ${num(years)} tahun, naik ${num(infl)}% per tahun, dihitung nilai kininya pada imbal hasil ${num(ret)}%: artinya dana sebesar itu, diinvestasikan, cukup untuk diambil tiap tahun sampai habis.`, `Income replacement: ${rp(need)} a year for ${num(years)} years, rising ${num(infl)}% a year, valued today at a ${num(ret)}% return: invested, that sum can be drawn every year until it runs out.`)}</Note>
        </>
      ) : (
        <Stats cols={2}>
          <Stat label={t('UP ideal (10× penghasilan setahun)', 'Ideal cover (10× yearly income)')} value={rp(quick)} />
          <Stat label={t('Kekurangan', 'Shortfall')} value={rp(quickGap)} tone={quickGap > 0 ? 'bad' : 'good'} />
        </Stats>
      )}
      <Note>{t('Perkiraan untuk bahan diskusi dengan agen atau perencana keuangan, bukan rekomendasi produk. Asuransi jiwa berjangka (term life) biasanya memberi UP besar dengan premi paling rendah.', 'An estimate to discuss with an agent or planner, not a product recommendation. Term life insurance usually gives the largest cover for the lowest premium.')}</Note>
    </div>
  )
}
