import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Corporate income tax (PPh Badan): taxable income from commercial profit
// and fiscal corrections, the 22% rate, the art. 31E facility (half the rate
// on the share of income from the first Rp4.8 billion of turnover, for
// turnover up to Rp50 billion), listed-company reduction, prepaid credits,
// and the monthly PPh 25 for next year. PP 55/2022 final 0.5% is compared.

const RATE = 22
const CAP = 4_800_000_000
const LIMIT = 50_000_000_000

function pphBadan(gross: number, pkp: number, listed: boolean) {
  const rate = (listed ? RATE - 3 : RATE) / 100
  if (pkp <= 0) return { tax: 0, facilityPkp: 0, mode: 'normal' as const }
  if (!listed && gross <= CAP) return { tax: pkp * rate * 0.5, facilityPkp: pkp, mode: 'full31e' as const }
  if (!listed && gross <= LIMIT) {
    const facilityPkp = (CAP / gross) * pkp
    return { tax: facilityPkp * rate * 0.5 + (pkp - facilityPkp) * rate, facilityPkp, mode: 'part31e' as const }
  }
  return { tax: pkp * rate, facilityPkp: 0, mode: 'normal' as const }
}

export default function PphBadan() {
  const t = useT()
  const [v, setV] = useState({ gross: '3.000.000.000', profit: '400.000.000', plus: '20.000.000', minus: '15.000.000', loss: '0', credit22: '0', credit23: '5.000.000', credit25: '30.000.000', credit24: '0' })
  const [listed, setListed] = useState(false)
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x })
  const gross = num(v.gross)
  const fiscal = num(v.profit, true) + num(v.plus) - num(v.minus)
  const pkp = Math.floor(Math.max(0, fiscal - num(v.loss)) / 1000) * 1000
  const r = pphBadan(gross, pkp, listed)
  const credits = num(v.credit22) + num(v.credit23) + num(v.credit24) + num(v.credit25)
  const due = r.tax - credits
  const pph25 = Math.max(0, (r.tax - num(v.credit22) - num(v.credit23) - num(v.credit24)) / 12)
  const finalUmkm = gross * 0.005
  const effective = fiscal > 0 ? (r.tax / fiscal) * 100 : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Peredaran bruto setahun', 'Gross turnover (year)')} value={v.gross} onChange={set('gross')} />
        <Field label={t('Laba komersial sebelum pajak', 'Book profit before tax')} value={v.profit} onChange={set('profit')} hint={t('minus jika rugi', 'negative for a loss')} />
        <Field label={t('Koreksi fiskal positif', 'Positive fiscal adjustments')} value={v.plus} onChange={set('plus')} hint={t('biaya tak boleh dikurangkan: natura, sumbangan…', 'non-deductible costs')} />
        <Field label={t('Koreksi fiskal negatif', 'Negative fiscal adjustments')} value={v.minus} onChange={set('minus')} hint={t('penghasilan final/bukan objek: bunga deposito…', 'final-taxed or exempt income')} />
        <Field label={t('Kompensasi rugi tahun lalu', 'Loss carried forward')} value={v.loss} onChange={set('loss')} hint={t('maksimal 5 tahun', 'up to 5 years')} />
      </div>
      <Segmented label={t('Jenis wajib pajak', 'Taxpayer type')} value={listed ? 'tbk' : 'biasa'} onChange={(x) => setListed(x === 'tbk')} options={[{ value: 'biasa', label: t('Badan biasa', 'Ordinary company') }, { value: 'tbk', label: t('Tbk (≥40% saham publik, tarif 19%)', 'Listed (≥40% public, 19%)') }]} />
      <Stats cols={3}>
        <Stat label={t('Penghasilan kena pajak', 'Taxable income')} value={rp(pkp)} sub={t(`laba fiskal ${rp(fiscal)}`, `fiscal profit ${rp(fiscal)}`)} />
        <Stat label={t('PPh Badan terutang', 'Corporate tax due')} value={rp(r.tax)} sub={t(`tarif efektif ${fmt(effective, 2)}%`, `effective rate ${fmt(effective, 2)}%`)} />
        <Stat label={t('Fasilitas Pasal 31E', 'Art. 31E facility')} value={r.mode === 'normal' ? t('Tidak berlaku', 'Not applicable') : r.mode === 'full31e' ? t('Seluruh PKP', 'All income') : `${rp(r.facilityPkp)}`} sub={r.mode === 'part31e' ? t('PKP yang dapat tarif ½', 'income taxed at half rate') : r.mode === 'full31e' ? t('omzet ≤ Rp4,8 M: tarif 11%', 'turnover ≤ Rp4.8 bn: 11%') : listed ? t('Tbk tidak dapat 31E', 'listed firms do not get 31E') : t('omzet > Rp50 M', 'turnover > Rp50 bn')} />
      </Stats>

      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Kredit pajak (sudah dipotong/dibayar)', 'Tax credits (already withheld/paid)')}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="PPh 22" value={v.credit22} onChange={set('credit22')} />
          <Field label="PPh 23" value={v.credit23} onChange={set('credit23')} />
          <Field label={t('PPh 24 (luar negeri)', 'PPh 24 (foreign)')} value={v.credit24} onChange={set('credit24')} />
          <Field label={t('PPh 25 dibayar', 'PPh 25 paid')} value={v.credit25} onChange={set('credit25')} />
        </div>
        <Stats cols={2}>
          <Stat label={due >= 0 ? t('PPh 29 kurang bayar', 'Balance due (PPh 29)') : t('Lebih bayar', 'Overpaid')} value={rp(Math.abs(due))} tone={due > 0 ? 'bad' : 'good'} />
          <Stat label={t('Angsuran PPh 25 tahun depan', 'Monthly PPh 25 next year')} value={rp(pph25)} sub={t('per bulan, (terutang − kredit 22/23/24) ÷ 12', 'per month, (tax − credits 22/23/24) ÷ 12')} />
        </Stats>
      </div>
      {gross <= CAP && (
        <p className="rounded-xl border p-3 text-sm">{t(`Pembanding PP 55/2022 (PPh final 0,5% dari omzet, untuk jangka waktu terbatas): ${rp(finalUmkm)} setahun, ${finalUmkm < r.tax ? 'lebih kecil' : 'lebih besar'} dari skema normal.`, `Comparison, PP 55/2022 (0.5% final tax on turnover, for a limited period): ${rp(finalUmkm)} a year, ${finalUmkm < r.tax ? 'less' : 'more'} than the normal scheme.`)}</p>
      )}
      <Note>{t('Perhitungan sederhana untuk perencanaan: tarif 22% (UU HPP), fasilitas Pasal 31E untuk omzet sampai Rp50 miliar, PKP dibulatkan ke bawah ribuan. Koreksi fiskal, kompensasi rugi dan kredit pajak harus sesuai bukti potong dan SPT; konsultasikan dengan konsultan pajak.', 'A simple planning calculation: 22% rate, art. 31E for turnover up to Rp50 billion, taxable income rounded down to thousands. Adjustments, losses and credits must match your withholding slips and return; check with a tax adviser.')}</Note>
    </div>
  )
}
