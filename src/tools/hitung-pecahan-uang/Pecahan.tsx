import { useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { amountWords } from '@/tools/kwitansi/pdf'

// Cash count by denomination: sheets/coins per rupiah denomination → subtotals,
// total and the amount in words, printable as a count slip. The other way
// round, an amount is broken into the fewest notes and coins (optionally
// without some denominations).

const NOTES = [100000, 50000, 20000, 10000, 5000, 2000, 1000]
const COINS = [1000, 500, 200, 100]
const ALL = [...NOTES.map((v) => ({ v, coin: false })), ...COINS.map((v) => ({ v, coin: true }))]
const key = (d: { v: number; coin: boolean }) => `${d.coin ? 'c' : 'n'}${d.v}`

export default function Pecahan() {
  const t = useT()
  const [tab, setTab] = useState<'count' | 'split'>('count')
  const [counts, setCounts] = useState<Record<string, string>>({})
  const [amount, setAmount] = useState('1.875.500')
  const [skip, setSkip] = useState<string[]>([])
  const [label, setLabel] = useState('')
  const sub = (d: (typeof ALL)[number]) => num(counts[key(d)] ?? '') * d.v
  const total = ALL.reduce((a, d) => a + sub(d), 0)
  const pieces = ALL.reduce((a, d) => a + num(counts[key(d)] ?? ''), 0)
  const unit = (d: (typeof ALL)[number]) => (d.coin ? t('keping', 'coins') : t('lembar', 'notes'))

  // Greedy works for rupiah denominations; skipped ones are left out.
  const split = (() => {
    let rest = Math.round(num(amount))
    const out: { d: (typeof ALL)[number]; n: number }[] = []
    for (const d of ALL.filter((x) => !skip.includes(key(x)))) {
      const n = Math.floor(rest / d.v)
      if (n) out.push({ d, n })
      rest -= n * d.v
    }
    return { out, rest }
  })()
  const summary = ALL.filter((d) => num(counts[key(d)] ?? '') > 0).map((d) => `${rp(d.v)}${d.coin ? ' (koin)' : ''} × ${fmt(num(counts[key(d)]), 0)} = ${rp(sub(d))}`).join('\n') + `\nTotal: ${rp(total)}\n${amountWords(total)}`

  const print = () => {
    const rows = ALL.map((d) => `<tr><td>${rp(d.v)}${d.coin ? ' (koin)' : ''}</td><td class="n">${fmt(num(counts[key(d)] ?? ''), 0)}</td><td class="n">${rp(sub(d))}</td></tr>`).join('')
    printHtml(
      t('Rincian Pecahan Uang', 'Cash Count'),
      `<h1>${t('Rincian Pecahan Uang', 'Cash Count')}</h1><p>${escapeHtml(label)}${label ? ' · ' : ''}${new Date().toLocaleString(locale())}</p><table><thead><tr><th>${t('Pecahan', 'Denomination')}</th><th class="n">${t('Jumlah', 'Count')}</th><th class="n">${t('Nilai', 'Value')}</th></tr></thead><tbody>${rows}<tr><td><b>Total</b></td><td class="n"><b>${fmt(pieces, 0)}</b></td><td class="n"><b>${rp(total)}</b></td></tr></tbody></table><p><i>${escapeHtml(amountWords(total))}</i></p><p style="margin-top:50px">${t('Dihitung oleh', 'Counted by')}: ____________ &nbsp; &nbsp; ${t('Diperiksa oleh', 'Checked by')}: ____________</p>`,
    )
  }

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Calculate')} value={tab} onChange={setTab} options={[{ value: 'count', label: t('Lembar → total', 'Count → total') }, { value: 'split', label: t('Nominal → pecahan', 'Amount → notes') }]} />
      {tab === 'count' ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            {ALL.map((d) => (
              <label key={key(d)} className="grid grid-cols-[6.5rem_1fr_7.5rem] items-center gap-2 text-sm">
                <span className="font-medium tabular-nums">{rp(d.v)}{d.coin && <span className="text-xs text-muted-foreground"> {t('koin', 'coin')}</span>}</span>
                <input className={inputCls} inputMode="numeric" value={counts[key(d)] ?? ''} placeholder="0" onChange={(e) => setCounts({ ...counts, [key(d)]: e.target.value })} aria-label={`${rp(d.v)} ${unit(d)}`} />
                <span className="text-right tabular-nums text-muted-foreground">{rp(sub(d))}</span>
              </label>
            ))}
          </div>
          <Stats cols={2}>
            <Stat label="Total" value={rp(total)} sub={t(`${fmt(pieces, 0)} lembar/keping`, `${fmt(pieces, 0)} pieces`)} />
            <div><p className="text-xs text-muted-foreground">{t('Terbilang', 'In words')}</p><p className="text-sm font-medium">{amountWords(total)}</p></div>
          </Stats>
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-56"><Field label={t('Keterangan (kasir, laci, tanggal)', 'Label (cashier, drawer, date)')} numeric={false} value={label} onChange={setLabel} /></div>
            <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak rincian', 'Print slip')}</button>
            <CopyButton text={summary} label={t('Salin', 'Copy')} variant="outline" />
            <button type="button" onClick={() => setCounts({})} className="inline-flex h-10 items-center gap-1 px-2 text-sm text-muted-foreground"><RotateCcw className="size-4" />{t('Kosongkan', 'Clear')}</button>
          </div>
        </>
      ) : (
        <>
          <Field label={t('Nominal (Rp)', 'Amount (Rp)')} value={amount} onChange={setAmount} />
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t('Pecahan yang tersedia (ketuk untuk melewati)', 'Available denominations (tap to skip)')}</p>
            <div className="flex flex-wrap gap-1.5">
              {ALL.map((d) => (
                <button key={key(d)} type="button" onClick={() => setSkip(skip.includes(key(d)) ? skip.filter((x) => x !== key(d)) : [...skip, key(d)])} className={`rounded-full border px-2.5 py-1 text-xs ${skip.includes(key(d)) ? 'text-muted-foreground line-through' : 'border-brand-2'}`}>{rp(d.v)}{d.coin ? ' koin' : ''}</button>
              ))}
            </div>
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {split.out.map(({ d, n }) => (
              <li key={key(d)} className="flex justify-between p-2"><span>{rp(d.v)}{d.coin ? ` ${t('koin', 'coin')}` : ''}</span><span className="tabular-nums"><b>{fmt(n, 0)}</b> {unit(d)} = {rp(n * d.v)}</span></li>
            ))}
          </ul>
          {split.rest > 0 && <p className="text-sm text-amber-700 dark:text-amber-400">{t(`Sisa ${rp(split.rest)} tidak bisa dipecah dengan pecahan yang dipilih.`, `${rp(split.rest)} left that the chosen denominations can’t make.`)}</p>}
          <p className="text-sm"><i>{amountWords(Math.round(num(amount)))}</i></p>
        </>
      )}
      <Note>{t('Pecahan rupiah yang beredar: uang kertas Rp1.000 sampai Rp100.000 dan koin Rp100 sampai Rp1.000. Tidak ada yang disimpan atau dikirim.', 'Rupiah in circulation: notes from Rp1,000 to Rp100,000 and coins from Rp100 to Rp1,000. Nothing is stored or sent.')}</Note>
    </div>
  )
}
