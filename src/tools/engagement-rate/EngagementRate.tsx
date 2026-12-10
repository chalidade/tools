import { useEffect, useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { locale, useT } from '@/lib/i18n'
import { erFollowers, erLabel, erReach, estimate, FORMAT_FACTOR, interactions, RATES_CHECKED, tierOf, TIERS, type Format, type Metrics } from './rates'

const KEY = 'engagement-rate:last'
const EMPTY: Metrics = { followers: 0, likes: 0, comments: 0, shares: 0, saves: 0, reach: 0 }

const pct = (v: number) => `${(v * 100).toLocaleString(locale(), { maximumFractionDigits: 2 })}%`

export default function EngagementRate() {
  const t = useT()
  const [m, setM] = useState<Metrics>(() => {
    try {
      return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return EMPTY
    }
  })
  const [format, setFormat] = useState<Format>('feed')
  const [currency, setCurrency] = useState<'idr' | 'usd'>(() => (locale() === 'id-ID' ? 'idr' : 'usd'))
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(m)), [m])

  const money = (v: number) =>
    new Intl.NumberFormat(locale(), { style: 'currency', currency: currency === 'idr' ? 'IDR' : 'USD', maximumFractionDigits: 0 }).format(
      currency === 'idr' ? Math.round(v / 50_000) * 50_000 : Math.round(v / 5) * 5,
    )

  const er = erFollowers(m)
  const err = erReach(m)
  const tier = tierOf(m.followers)
  const est = estimate(m, format, currency)
  const label = erLabel(er, tier)
  const labelText = { low: t('di bawah rata-rata', 'below average'), average: t('rata-rata', 'average'), good: t('bagus', 'good'), high: t('sangat tinggi', 'very high') }[label]

  const num = (k: keyof Metrics, label: string, hint?: string) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={m[k] || ''}
        onChange={(e) => setM({ ...m, [k]: Math.max(0, +e.target.value || 0) })}
        className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm text-foreground"
      />
      {hint && <span className="block text-[11px] font-normal">{hint}</span>}
    </label>
  )

  const summary = [
    `Followers: ${m.followers.toLocaleString(locale())}${tier ? ` (${tier.name})` : ''}`,
    `ER (followers): ${pct(er)}`,
    m.reach ? `ER (reach): ${pct(err)}` : '',
    est ? `${t('Perkiraan tarif', 'Estimated rate')} (${format}): ${money(est.low)} – ${money(est.high)}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4 rounded-2xl border bg-card p-4">
        <p className="text-sm text-muted-foreground">{t('Isi rata-rata per postingan (mis. dari 10 postingan terakhir).', 'Enter averages per post (e.g. from your last 10 posts).')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {num('followers', 'Followers')}
          {num('reach', t('Jangkauan / tayangan', 'Reach / views'), t('Opsional, dari insight akun', 'Optional, from your account insights'))}
          {num('likes', t('Suka', 'Likes'))}
          {num('comments', t('Komentar', 'Comments'))}
          {num('shares', t('Bagikan', 'Shares'))}
          {num('saves', t('Simpan', 'Saves'))}
        </div>
        <p className="text-xs text-muted-foreground">
          {t('Rumus: ER = (suka + komentar + bagikan + simpan) ÷ followers. ER per jangkauan memakai jangkauan sebagai pembagi.', 'Formula: ER = (likes + comments + shares + saves) ÷ followers. ER by reach divides by reach instead.')}
        </p>
      </div>

      <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border p-3">
            <p className="font-mono text-[11px] text-muted-foreground">ER / followers</p>
            <p className="text-2xl font-semibold">{pct(er)}</p>
          </div>
          <div className="rounded-xl border p-3">
            <p className="font-mono text-[11px] text-muted-foreground">ER / {t('jangkauan', 'reach')}</p>
            <p className="text-2xl font-semibold">{m.reach ? pct(err) : '–'}</p>
          </div>
        </div>
        {tier ? (
          <p className="text-sm">
            {t(`Kategori ${tier.name}. ER-mu ${labelText} untuk kategori ini (umumnya ±${pct(tier.typicalEr)}).`, `${tier.name} tier. Your ER is ${labelText} for this tier (typically ~${pct(tier.typicalEr)}).`)}
            <span className="block text-xs text-muted-foreground">{interactions(m).toLocaleString(locale())} {t('interaksi per postingan', 'interactions per post')}</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{t('Isi followers (minimal 1.000) untuk melihat kategori dan tarif.', 'Enter followers (at least 1,000) to see the tier and rate.')}</p>
        )}
        <Segmented<Format>
          label={t('Jenis konten', 'Content type')}
          value={format}
          options={(Object.keys(FORMAT_FACTOR) as Format[]).map((f) => ({ value: f, label: { feed: 'Feed', reels: 'Reels', story: 'Story', tiktok: 'TikTok' }[f] }))}
          onChange={setFormat}
        />
        <Segmented label={t('Mata uang', 'Currency')} value={currency} options={[{ value: 'idr', label: 'IDR' }, { value: 'usd', label: 'USD' }]} onChange={setCurrency} />
        {est && (
          <div className="rounded-xl border border-brand-2/50 p-3">
            <p className="font-mono text-[11px] text-muted-foreground">{t('Perkiraan tarif per konten', 'Estimated rate per post')}</p>
            <p className="text-xl font-semibold">
              {money(est.low)} – {money(est.high)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(
                `= followers ÷ 1.000 × tarif dasar ${est.tier.name} × ${FORMAT_FACTOR[format]} (${format}) × ${est.adj.toFixed(2)} (penyesuaian ER, 0,5–2).`,
                `= followers ÷ 1,000 × ${est.tier.name} base rate × ${FORMAT_FACTOR[format]} (${format}) × ${est.adj.toFixed(2)} (ER adjustment, 0.5–2).`,
              )}
            </p>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          {t(
            `Tarif hanya patokan kasar dari rentang survei publik (dicek ${RATES_CHECKED}). Harga nyata bergantung pada niche, lokasi audiens, hak pakai konten, dan eksklusivitas.`,
            `The rate is only a rough guide from public survey ranges (checked ${RATES_CHECKED}). Real prices depend on niche, audience location, usage rights and exclusivity.`,
          )}
        </p>
        <CopyButton text={summary} variant="outline" label={t('Salin ringkasan rate card', 'Copy rate card summary')} disabled={!m.followers} />
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">{t('Tarif dasar per kategori', 'Base rates per tier')}</summary>
          <ul className="mt-2 space-y-1 font-mono">
            {TIERS.map((x) => (
              <li key={x.id}>
                {x.name} ({x.min.toLocaleString(locale())}+): {currency === 'idr' ? `Rp${x.idr[0].toLocaleString('id-ID')}–${x.idr[1].toLocaleString('id-ID')}` : `$${x.usd[0]}–${x.usd[1]}`} / 1.000 followers
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  )
}
