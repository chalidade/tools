import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'

// Time deposit: amount, yearly rate and tenor → gross interest (actual days
// over 365, as banks count), 20% final tax (deposits up to Rp7.5 million are
// exempt), net interest and the effective rate; with automatic roll-over
// (ARO), the interest can be added to the principal each period.

const TENORS = [1, 3, 6, 12, 24]

function addMonths(iso: string, m: number) {
  const d = new Date(`${iso}T12:00:00`)
  const day = d.getDate()
  d.setMonth(d.getMonth() + m)
  if (d.getDate() < day) d.setDate(0)
  return d
}

export default function Deposito() {
  const t = useT()
  const [amount, setAmount] = useState('100.000.000')
  const [rate, setRate] = useState('4,5')
  const [tenor, setTenor] = useState(3)
  const [start, setStart] = useState(todayIso())
  const [taxed, setTaxed] = useState(true)
  const [rolls, setRolls] = useState('4')
  const [aro, setAro] = useState<'compound' | 'principal'>('compound')

  const r = num(rate) / 100
  const rows: { from: Date; to: Date; days: number; principal: number; gross: number; tax: number; net: number }[] = []
  let principal = num(amount)
  let from = new Date(`${start}T12:00:00`)
  const n = Math.max(1, Math.min(60, Math.round(num(rolls)) || 1))
  for (let i = 0; i < n; i++) {
    const to = addMonths(start, tenor * (i + 1))
    const days = Math.round((to.getTime() - from.getTime()) / 86_400_000)
    const gross = (principal * r * days) / 365
    const tax = taxed && principal > 7_500_000 ? gross * 0.2 : 0
    const net = gross - tax
    rows.push({ from, to, days, principal, gross, tax, net })
    if (aro === 'compound') principal += net
    from = to
  }
  const first = rows[0]
  const totalNet = rows.reduce((a, x) => a + x.net, 0)
  const end = aro === 'compound' ? principal : num(amount) + totalNet
  const years = rows.reduce((a, x) => a + x.days, 0) / 365
  const eff = num(amount) > 0 && years > 0 ? ((end / num(amount)) ** (1 / years) - 1) * 100 : 0
  const d = (x: Date) => x.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nominal (Rp)', 'Amount (Rp)')} value={amount} onChange={setAmount} />
        <Field label={t('Bunga per tahun (%)', 'Yearly rate (%)')} value={rate} onChange={setRate} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal penempatan', 'Start date')}<input type="date" className={inputCls} value={start} onChange={(e) => e.target.value && setStart(e.target.value)} /></label>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={taxed} onChange={(e) => setTaxed(e.target.checked)} />{t('Potong pajak 20%', 'Deduct 20% tax')}</label>
      </div>
      <Segmented label={t('Tenor', 'Tenor')} value={tenor} onChange={setTenor} options={TENORS.map((m) => ({ value: m, label: t(`${m} bulan`, `${m} mo`) }))} />
      <Stats cols={4}>
        <Stat label={t('Bunga kotor', 'Gross interest')} value={rp(first.gross)} sub={t(`${first.days} hari`, `${first.days} days`)} />
        <Stat label={t('Pajak 20%', '20% tax')} value={rp(first.tax)} sub={num(amount) <= 7_500_000 && taxed ? t('bebas pajak (≤ Rp7,5 juta)', 'tax-free (≤ Rp7.5M)') : undefined} />
        <Stat label={t('Bunga bersih', 'Net interest')} value={rp(first.net)} tone="good" sub={t(`≈ ${rp(first.net / tenor)} per bulan`, `≈ ${rp(first.net / tenor)} a month`)} />
        <Stat label={t('Saat jatuh tempo', 'At maturity')} value={rp(num(amount) + first.net)} sub={d(first.to)} />
      </Stats>

      <div className="space-y-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-40"><Field label={t('Diperpanjang (kali periode)', 'Roll-overs (periods)')} value={rolls} onChange={setRolls} /></div>
          <Segmented label="ARO" value={aro} onChange={setAro} options={[{ value: 'compound', label: t('Bunga ditambahkan ke pokok', 'Interest added to principal') }, { value: 'principal', label: t('Pokok saja, bunga diambil', 'Principal only, interest paid out') }]} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Periode', 'Period')}</th><th>{t('Jatuh tempo', 'Maturity')}</th><th className="text-right">{t('Pokok', 'Principal')}</th><th className="text-right">{t('Bunga bersih', 'Net interest')}</th></tr></thead>
            <tbody className="divide-y tabular-nums">
              {rows.map((x, i) => (
                <tr key={i}><td className="py-1">{i + 1}</td><td>{d(x.to)} <span className="text-xs text-muted-foreground">({x.days} {t('hr', 'd')})</span></td><td className="text-right">{rp(x.principal)}</td><td className="text-right">{rp(x.net)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm">{t('Dana akhir', 'Final balance')}: <b>{rp(end)}</b> · {t('total bunga bersih', 'total net interest')} <b>{rp(totalNet)}</b> · {t('imbal hasil efektif', 'effective yield')} <b>{fmt(eff)}%</b> {t('per tahun', 'a year')}</p>
      </div>
      <Note>{t('Bunga dihitung harian (hari sebenarnya ÷ 365), cara yang dipakai kebanyakan bank. Pajak final 20% atas bunga deposito; deposito sampai Rp7,5 juta tidak dipotong. Dana dijamin LPS hanya bila bunganya tidak melebihi tingkat bunga penjaminan LPS yang berlaku dan saldo per bank paling banyak Rp2 miliar; cek angka terbaru di situs LPS.', 'Interest is counted daily (actual days ÷ 365), as most banks do. A 20% final tax applies to deposit interest; deposits up to Rp7.5 million are exempt. LPS insures a deposit only if its rate is not above the current LPS guarantee rate and up to Rp2 billion per bank; check the latest rate on the LPS site.')}</Note>
    </div>
  )
}
