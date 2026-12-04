import { useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { Field, Note, Warn, fmt, rp, num } from '@/components/tool/Form'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { OJK_CAP, RULES_AS_OF, dailyOffer, monthlyOffer, type LoanUse, type RateBasis, type RatePer, type Result } from './calc'

type Kind = 'monthly' | 'daily'

interface Form {
  principal: string
  rate: string
  per: RatePer
  basis: RateBasis
  months: string
  upfront: string
  upfrontPct: boolean
  repay: string
  days: string
}

const blank = (): Form => ({ principal: '', rate: '', per: 'month', basis: 'flat', months: '12', upfront: '', upfrontPct: true, repay: '', days: '30' })

function compute(kind: Kind, f: Form): Result | null {
  const p = num(f.principal)
  const fee = f.upfrontPct ? (p * num(f.upfront)) / 100 : num(f.upfront)
  if (kind === 'daily') return dailyOffer({ principal: p, repay: num(f.repay), days: Math.round(num(f.days)), upfront: fee })
  return monthlyOffer({ principal: p, ratePct: num(f.rate), per: f.per, basis: f.basis, months: Math.round(num(f.months)), upfront: fee })
}

const pct = (x: number, d = 2) => `${fmt(x * 100, d)}%`

export default function BungaPinjaman() {
  const t = useT()
  const [kind, setKind] = useState<Kind>('monthly')
  const [use, setUse] = useState<LoanUse>('konsumtif')
  const [compare, setCompare] = useState(false)
  const [a, setA] = useState<Form>(blank)
  const [b, setB] = useState<Form>(blank)
  const ra = compute(kind, a)
  const rb = compare ? compute(kind, b) : null
  const cheaper = ra && rb ? (ra.ear <= rb.ear ? 0 : 1) : -1

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-6">
        <Segmented
          label={t('Jenis pinjaman', 'Loan type')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'monthly', label: t('Cicilan bulanan', 'Monthly instalments') },
            { value: 'daily', label: t('Pinjol harian (sekali bayar)', 'Payday app (one repayment)') },
          ]}
        />
        <Segmented
          label={t('Untuk', 'Purpose')}
          value={use}
          onChange={setUse}
          options={[
            { value: 'konsumtif', label: t('Konsumtif', 'Consumer') },
            { value: 'produktif', label: t('Produktif/usaha', 'Business') },
          ]}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="size-4" />
        {t('Bandingkan dua tawaran', 'Compare two offers')}
      </label>

      <div className={cn('grid gap-6', compare && 'lg:grid-cols-2')}>
        <Offer title={compare ? t('Tawaran A', 'Offer A') : undefined} kind={kind} form={a} setForm={setA} result={ra} use={use} best={cheaper === 0} />
        {compare && <Offer title={t('Tawaran B', 'Offer B')} kind={kind} form={b} setForm={setB} result={rb} use={use} best={cheaper === 1} />}
      </div>

      {ra && rb && (
        <p className="rounded-xl border bg-muted/40 p-4 text-sm">
          {t(
            `Tawaran ${cheaper === 0 ? 'A' : 'B'} lebih murah: bunga efektifnya ${pct(Math.min(ra.ear, rb.ear), 1)} setahun dibanding ${pct(Math.max(ra.ear, rb.ear), 1)}. Selisih biaya total ${rp(Math.abs(ra.cost - rb.cost))}.`,
            `Offer ${cheaper === 0 ? 'A' : 'B'} is cheaper: ${pct(Math.min(ra.ear, rb.ear), 1)} a year effective versus ${pct(Math.max(ra.ear, rb.ear), 1)}. Total cost differs by ${rp(Math.abs(ra.cost - rb.cost))}.`,
          )}
        </p>
      )}

      <Note>
        {t(
          `Bunga flat dihitung dari pokok awal sepanjang tenor, padahal pokoknya makin kecil, jadi bunga sebenarnya hampir dua kali lipat. Biaya yang dipotong di depan membuat uang yang kamu terima lebih kecil dari pokok, dan ikut dihitung. Bunga efektif dicari dari uang yang diterima dan angsuran yang dibayar (IRR). Batas OJK untuk pinjaman daring (SEOJK 19/2023) sejak 1 Januari 2026: manfaat ekonomi (bunga + semua biaya) paling tinggi ${fmt(OJK_CAP.konsumtif, 3)}% per hari untuk konsumtif dan ${fmt(OJK_CAP.produktif, 3)}% per hari untuk produktif; batas itu khusus pinjol berizin OJK, bukan bank atau leasing. Data per ${new Date(RULES_AS_OF).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}.`,
          `A flat rate is charged on the original principal for the whole term even though the balance shrinks, so the real rate is almost double. Fees taken at payout mean you receive less than the principal, and they are counted. The effective rate is solved from the money received and the instalments paid (IRR). OJK's cap for online lending (SEOJK 19/2023) since 1 January 2026: interest plus all fees at most ${fmt(OJK_CAP.konsumtif, 3)}% a day for consumer loans and ${fmt(OJK_CAP.produktif, 3)}% a day for business loans; it applies to OJK-licensed lending apps, not banks or leasing.`,
        )}
      </Note>
    </div>
  )
}

function Offer({ title, kind, form, setForm, result, use, best }: { title?: string; kind: Kind; form: Form; setForm: (f: Form) => void; result: Result | null; use: LoanUse; best: boolean }) {
  const t = useT()
  const set = <K extends keyof Form>(k: K) => (v: Form[K]) => setForm({ ...form, [k]: v })
  const cap = OJK_CAP[use] / 100
  const over = result && result.dailyCost > cap

  return (
    <section className={cn('space-y-4', title && 'rounded-xl border p-4', best && 'border-emerald-500')}>
      {title && (
        <h3 className="font-semibold">
          {title} {best && <span className="ml-1 rounded bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-300">{t('Lebih murah', 'Cheaper')}</span>}
        </h3>
      )}
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <Field label={t('Pokok pinjaman (Rp)', 'Loan amount (Rp)')} value={form.principal} onChange={set('principal')} placeholder="5.000.000" />
        {kind === 'monthly' ? (
          <>
            <Field label={t(`Bunga per ${form.per === 'month' ? 'bulan' : 'tahun'} (%)`, `Interest per ${form.per} (%)`)} value={form.rate} onChange={set('rate')} placeholder={form.per === 'month' ? '2' : '24'} />
            <Field label={t('Tenor (bulan)', 'Term (months)')} value={form.months} onChange={set('months')} />
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Segmented
                label={t('Jenis bunga', 'Rate type')}
                value={form.basis}
                onChange={set('basis')}
                options={[
                  { value: 'flat', label: 'Flat' },
                  { value: 'effective', label: t('Efektif/anuitas', 'Effective') },
                ]}
              />
              <Segmented
                label={t('Bunga per', 'Rate per')}
                value={form.per}
                onChange={set('per')}
                options={[
                  { value: 'month', label: t('Bulan', 'Month') },
                  { value: 'year', label: t('Tahun', 'Year') },
                ]}
              />
            </div>
          </>
        ) : (
          <>
            <Field label={t('Total dikembalikan (Rp)', 'Total to repay (Rp)')} value={form.repay} onChange={set('repay')} placeholder="1.150.000" />
            <Field label={t('Tenor (hari)', 'Term (days)')} value={form.days} onChange={set('days')} />
          </>
        )}
        <div className="space-y-1">
          <Field
            label={t(`Biaya dipotong di depan (${form.upfrontPct ? '%' : 'Rp'})`, `Fees taken at payout (${form.upfrontPct ? '%' : 'Rp'})`)}
            value={form.upfront}
            onChange={set('upfront')}
            placeholder="0"
            hint={t('Admin, provisi, asuransi', 'Admin, provision, insurance')}
          />
          <button type="button" onClick={() => setForm({ ...form, upfrontPct: !form.upfrontPct, upfront: '' })} className="text-xs text-primary underline">
            {form.upfrontPct ? t('Isi dalam rupiah', 'Enter in rupiah') : t('Isi dalam persen', 'Enter as percent')}
          </button>
        </div>
      </div>

      {result ? (
        <>
          <div className="grid gap-3 rounded-xl border bg-muted/40 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">{t('Bunga efektif per tahun', 'Effective yearly rate')}</p>
              <p className="text-3xl font-semibold tabular-nums">{pct(result.ear, 1)}</p>
              <p className="text-xs text-muted-foreground">
                APR {pct(result.apr, 1)} · {pct(result.monthly, 2)} {t('per bulan', 'a month')}
              </p>
            </div>
            <div className="space-y-1 text-sm tabular-nums">
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">{t('Uang diterima', 'You receive')}</span> {rp(result.received)}
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">{kind === 'monthly' ? t('Angsuran/bulan', 'Monthly payment') : t('Dibayar', 'You repay')}</span> {rp(result.payment)}
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">{t('Total dibayar', 'Total paid')}</span> {rp(result.totalPaid)}
              </p>
              <p className="flex justify-between gap-2 font-semibold">
                <span>{t('Biaya pinjaman', 'Cost of the loan')}</span> {rp(result.cost)}
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">{t('Biaya per hari', 'Cost per day')}</span> {pct(result.dailyCost, 3)}
              </p>
            </div>
          </div>
          {over && (
            <Warn>
              {t(
                `Biaya ${pct(result.dailyCost, 3)} per hari melewati batas OJK ${fmt(OJK_CAP[use], 3)}% per hari untuk pinjaman daring ${use}. Kalau ini pinjol, cek izinnya di ojk.go.id atau kontak OJK 157.`,
                `At ${pct(result.dailyCost, 3)} a day this is above OJK's ${fmt(OJK_CAP[use], 3)}% daily cap for ${use === 'konsumtif' ? 'consumer' : 'business'} online loans. If it's a lending app, check its licence on ojk.go.id or call OJK on 157.`,
              )}
            </Warn>
          )}
          {result.rows.length > 0 && (
            <details className="rounded-xl border">
              <summary className="cursor-pointer px-4 py-2 text-sm font-medium">{t('Tabel angsuran (sisa utang sebenarnya)', 'Schedule (true remaining balance)')}</summary>
              <div className="max-h-80 overflow-auto">
                <table className="w-full text-right text-sm tabular-nums">
                  <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">{t('Bulan', 'Month')}</th>
                      <th className="px-3 py-2 font-medium">{t('Angsuran', 'Payment')}</th>
                      <th className="px-3 py-2 font-medium">{t('Bunga efektif', 'True interest')}</th>
                      <th className="px-3 py-2 font-medium">{t('Sisa', 'Balance')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((r, i) => {
                      const prev = i === 0 ? result.received : result.rows[i - 1].balance
                      return (
                        <tr key={r.month} className="border-t">
                          <td className="px-3 py-1.5 text-left">{r.month}</td>
                          <td className="px-3 py-1.5">{rp(r.payment)}</td>
                          <td className="px-3 py-1.5">{rp(prev * result.monthly)}</td>
                          <td className="px-3 py-1.5">{rp(r.balance)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi pokok, bunga atau total pengembalian, dan tenor.', 'Enter the amount, the rate or total to repay, and the term.')}</p>
      )}
    </section>
  )
}
