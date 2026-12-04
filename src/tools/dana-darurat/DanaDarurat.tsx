import { useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { Field, Note, Stat, Stats, rp, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { EMERGENCY_MONTHS, monthsToReach, pension, type Status } from './plan'

export default function DanaDarurat() {
  const t = useT()
  const [tab, setTab] = useState<'darurat' | 'pensiun'>('darurat')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Hitung', 'Calculate')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'darurat', label: t('Dana darurat', 'Emergency fund') },
          { value: 'pensiun', label: t('Dana pensiun', 'Retirement') },
        ]}
      />
      {tab === 'darurat' ? <Emergency /> : <Retirement />}
    </div>
  )
}

const duration = (m: number, t: (a: string, b: string) => string) => {
  const y = Math.floor(m / 12)
  const mo = m % 12
  if (y === 0) return t(`${mo} bulan`, `${mo} months`)
  return mo ? t(`${y} tahun ${mo} bulan`, `${y} yr ${mo} mo`) : t(`${y} tahun`, `${y} years`)
}

function Emergency() {
  const t = useT()
  const [status, setStatus] = useState<Status>('single')
  const [expense, setExpense] = useState('')
  const [months, setMonths] = useState<number | null>(null)
  const [saved, setSaved] = useState('')
  const [monthly, setMonthly] = useState('')
  const [rate, setRate] = useState('4')

  const [lo, hi] = EMERGENCY_MONTHS[status]
  const m = months ?? hi
  const target = num(expense) * m
  const need = Math.max(0, target - num(saved))
  const reach = target > 0 ? monthsToReach(target, num(saved), num(monthly), num(rate)) : null

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Status', 'Status')}
        value={status}
        onChange={(s) => {
          setStatus(s)
          setMonths(null)
        }}
        options={[
          { value: 'single', label: t('Lajang', 'Single') },
          { value: 'married', label: t('Menikah', 'Married') },
          { value: 'kids', label: t('Menikah + anak', 'Married with kids') },
        ]}
      />
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <Field label={t('Pengeluaran per bulan (Rp)', 'Monthly spending (Rp)')} value={expense} onChange={setExpense} placeholder="5.000.000" hint={t('Kebutuhan wajib: makan, sewa, cicilan, tagihan', 'Essentials: food, rent, debts, bills')} />
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t(`Target: ${m} kali pengeluaran (saran ${lo}–${hi})`, `Target: ${m}× spending (advised ${lo}–${hi})`)}
          <input type="range" min={3} max={12} value={m} onChange={(e) => setMonths(Number(e.target.value))} className="w-full" />
        </label>
        <Field label={t('Dana darurat sekarang (Rp)', 'Saved so far (Rp)')} value={saved} onChange={setSaved} placeholder="0" />
        <Field label={t('Bisa disisihkan per bulan (Rp)', 'Can save per month (Rp)')} value={monthly} onChange={setMonthly} placeholder="1.000.000" />
        <Field label={t('Imbal hasil per tahun (%)', 'Yearly return (%)')} value={rate} onChange={setRate} hint={t('Tabungan/reksa dana pasar uang ±3–5%', 'Savings / money market ≈3–5%')} />
      </div>

      {target > 0 ? (
        <Stats cols={3}>
          <Stat label={t('Target dana darurat', 'Emergency fund target')} value={rp(target)} />
          <Stat label={t('Kurang', 'Still needed')} value={rp(need)} tone={need === 0 ? 'good' : undefined} />
          <Stat
            label={t('Tercapai dalam', 'Reached in')}
            value={reach === null ? '—' : reach === 0 ? t('Sudah!', 'Done!') : duration(reach, t)}
            sub={reach !== null && reach > 0 ? new Date(new Date().getFullYear(), new Date().getMonth() + reach).toLocaleDateString(t('id-ID', 'en-US'), { month: 'long', year: 'numeric' }) : reach === null ? t('Isi setoran bulanan', 'Enter a monthly amount') : undefined}
          />
        </Stats>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi pengeluaran bulanan.', 'Enter your monthly spending.')}</p>
      )}
      <Note>
        {t(
          'Patokan umum perencana keuangan: lajang 3–6 kali pengeluaran, menikah 6–9 kali, menikah dengan anak 9–12 kali. Pekerja lepas atau penghasilan tidak tetap sebaiknya ambil batas atas. Simpan di tempat yang mudah dicairkan dan tidak naik-turun, misalnya tabungan atau reksa dana pasar uang.',
          'A common planner rule of thumb: single 3–6× monthly spending, married 6–9×, married with children 9–12×. Freelancers or anyone with irregular income should aim high. Keep it somewhere easy to withdraw that does not swing in value, like a savings account or money-market fund.',
        )}
      </Note>
    </div>
  )
}

function Retirement() {
  const t = useT()
  const [age, setAge] = useState('30')
  const [retire, setRetire] = useState('56')
  const [until, setUntil] = useState('80')
  const [expense, setExpense] = useState('')
  const [inflation, setInflation] = useState('4')
  const [grow, setGrow] = useState('8')
  const [payout, setPayout] = useState('5')
  const [saved, setSaved] = useState('')

  const p = pension({
    age: num(age),
    retireAge: num(retire),
    untilAge: num(until),
    expense: num(expense),
    inflationPct: num(inflation),
    growPct: num(grow),
    payoutPct: num(payout),
    saved: num(saved),
  })

  return (
    <div className="space-y-6">
      <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
        <Field label={t('Usia sekarang', 'Age now')} value={age} onChange={setAge} />
        <Field label={t('Usia pensiun', 'Retirement age')} value={retire} onChange={setRetire} hint={t('Usia pensiun BPJS: 59 tahun (2026)', 'BPJS pension age: 59 (2026)')} />
        <Field label={t('Dana cukup sampai usia', 'Fund lasts until age')} value={until} onChange={setUntil} />
        <Field label={t('Pengeluaran per bulan, uang hari ini (Rp)', 'Monthly spending, in today’s money (Rp)')} value={expense} onChange={setExpense} placeholder="6.000.000" className="sm:col-span-2" />
        <Field label={t('Inflasi per tahun (%)', 'Inflation per year (%)')} value={inflation} onChange={setInflation} />
        <Field label={t('Imbal hasil saat menabung (%)', 'Return while saving (%)')} value={grow} onChange={setGrow} hint={t('Reksa dana campuran/saham jangka panjang', 'Long-term balanced/equity funds')} />
        <Field label={t('Imbal hasil saat pensiun (%)', 'Return in retirement (%)')} value={payout} onChange={setPayout} hint={t('Lebih aman: obligasi/deposito', 'Safer: bonds/deposits')} />
        <Field label={t('Sudah terkumpul (Rp)', 'Already saved (Rp)')} value={saved} onChange={setSaved} placeholder="0" />
      </div>
      {p ? (
        <>
          <Stats cols={3}>
            <Stat label={t('Dana pensiun dibutuhkan', 'Retirement fund needed')} value={rp(p.fund)} sub={t(`saat usia ${num(retire)}`, `at age ${num(retire)}`)} />
            <Stat label={t('Setoran per bulan', 'Monthly saving needed')} value={rp(p.monthly)} sub={t(`selama ${p.years} tahun`, `for ${p.years} years`)} tone={p.monthly === 0 ? 'good' : undefined} />
            <Stat label={t('Pengeluaran saat pensiun', 'Spending at retirement')} value={`${rp(p.expenseAtRetire)}`} sub={t('per bulan, setelah inflasi', 'a month, after inflation')} />
          </Stats>
          {num(saved) > 0 && (
            <p className="text-sm text-muted-foreground">
              {t(`Tabungan sekarang tumbuh jadi ${rp(p.savedGrows)} saat pensiun.`, `Today’s savings grow to ${rp(p.savedGrows)} by retirement.`)}
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi usia dan pengeluaran bulanan.', 'Enter the ages and monthly spending.')}</p>
      )}
      <Note>
        {t(
          'Pengeluaran dinaikkan dengan inflasi sampai pensiun dan terus naik selama masa pensiun; dana yang tersisa tetap berbunga. Setoran bulanan memakai rumus bunga majemuk yang sama dengan Kalkulator Tabungan. JHT dan Jaminan Pensiun BPJS belum dihitung, kurangi kebutuhan setoran bila kamu punya. Ini simulasi, bukan nasihat investasi.',
          'Spending rises with inflation until and during retirement; the remaining fund keeps earning. The monthly saving uses the same compound-interest formula as the Savings Calculator. BPJS JHT and pension benefits are not included; lower the target if you have them. A simulation, not investment advice.',
        )}
      </Note>
    </div>
  )
}
