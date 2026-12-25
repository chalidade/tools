import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

// Freelance rate: the take-home income you want, plus business costs, tax and
// a savings buffer, spread over the hours you can actually bill (weeks off
// and non-billable time removed) → hourly and daily rates, and a project
// price from estimated hours with a margin for revisions.

export default function TarifFreelance() {
  const t = useT()
  const [income, setIncome] = useState('12.000.000')
  const [costs, setCosts] = useState('1.500.000')
  const [tax, setTax] = useState('5')
  const [buffer, setBuffer] = useState('15')
  const [hours, setHours] = useState('40')
  const [billable, setBillable] = useState('60')
  const [weeksOff, setWeeksOff] = useState('6')
  const [projHours, setProjHours] = useState('30')
  const [revision, setRevision] = useState('20')

  const yearNet = num(income) * 12
  const yearCosts = num(costs) * 12
  const beforeTax = (yearNet + yearCosts) * (1 + num(buffer) / 100)
  const revenue = num(tax) < 100 ? beforeTax / (1 - num(tax) / 100) : 0
  const weeks = Math.max(0, 52 - num(weeksOff))
  const billHours = weeks * num(hours) * (num(billable) / 100)
  const hourly = billHours > 0 ? revenue / billHours : 0
  const daily = hourly * 8
  const project = hourly * num(projHours) * (1 + num(revision) / 100)
  const round = (v: number) => Math.ceil(v / 5000) * 5000

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Ingin dibawa pulang per bulan (Rp)', 'Take-home per month (Rp)')} value={income} onChange={setIncome} />
        <Field label={t('Biaya usaha per bulan (Rp)', 'Business costs per month (Rp)')} value={costs} onChange={setCosts} hint={t('Internet, software, alat, BPJS', 'Internet, software, gear, insurance')} />
        <Field label={t('Pajak (% omzet)', 'Tax (% of revenue)')} value={tax} onChange={setTax} hint={t('Mis. PPh final UMKM 0,5% atau perkiraan PPh 21', 'E.g. 0.5% SME final tax or your estimate')} />
        <Field label={t('Cadangan (sakit, sepi order) %', 'Buffer (sick days, slow months) %')} value={buffer} onChange={setBuffer} />
        <Field label={t('Jam kerja per minggu', 'Working hours per week')} value={hours} onChange={setHours} />
        <Field label={t('Bisa ditagih (%)', 'Billable share (%)')} value={billable} onChange={setBillable} hint={t('Sisanya admin, cari klien, belajar', 'The rest is admin, sales, learning')} />
        <Field label={t('Libur per tahun (minggu)', 'Weeks off per year')} value={weeksOff} onChange={setWeeksOff} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Tarif per jam', 'Hourly rate')} value={rp(round(hourly))} />
        <Stat label={t('Tarif per hari (8 jam)', 'Day rate (8 h)')} value={rp(round(daily))} />
        <Stat label={t('Omzet setahun yang dibutuhkan', 'Yearly revenue needed')} value={rp(revenue)} />
        <Stat label={t('Jam tertagih setahun', 'Billable hours a year')} value={fmt(billHours, 0)} sub={t(`${fmt(weeks, 0)} minggu kerja`, `${fmt(weeks, 0)} working weeks`)} />
      </Stats>
      <div className="grid grid-cols-2 items-end gap-3 rounded-xl border p-4 sm:grid-cols-3">
        <Field label={t('Perkiraan jam proyek', 'Project hours estimate')} value={projHours} onChange={setProjHours} />
        <Field label={t('Margin revisi & risiko (%)', 'Revision & risk margin (%)')} value={revision} onChange={setRevision} />
        <Stat label={t('Harga proyek', 'Project price')} value={rp(round(project))} />
      </div>
      <Note>{t('Rumus: (pendapatan bersih + biaya) × (1 + cadangan) ÷ (1 − pajak) ÷ jam yang bisa ditagih. Bandingkan dengan tarif pasar di bidangmu; kalau jauh di bawah, naikkan tarif atau kurangi jam yang tidak tertagih.', 'Formula: (take-home + costs) × (1 + buffer) ÷ (1 − tax) ÷ billable hours. Compare with market rates in your field; if you are far below, raise your rate or cut non-billable time.')}</Note>
    </div>
  )
}
