import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useLang, useT } from '@/lib/i18n'

// YouTube earnings estimate: long-form views × RPM (what the creator gets per
// 1,000 views, after YouTube's share) plus Shorts views × Shorts RPM, per day,
// month and year; or CPM mode, from what advertisers pay, the share of
// monetised playbacks and the 55% creator cut. Also the views needed for a
// target income. Rough: real RPM varies by niche, audience country and season.

const NICHES: { name: [string, string]; rpm: number }[] = [
  { name: ['Hiburan / vlog', 'Entertainment / vlog'], rpm: 5000 },
  { name: ['Game', 'Gaming'], rpm: 6000 },
  { name: ['Musik', 'Music'], rpm: 4000 },
  { name: ['Edukasi / tutorial', 'Education / how-to'], rpm: 12000 },
  { name: ['Teknologi / gadget', 'Tech / gadgets'], rpm: 18000 },
  { name: ['Keuangan / bisnis', 'Finance / business'], rpm: 30000 },
]

export default function YouTube() {
  const t = useT()
  const en = useLang() === 'en'
  const [mode, setMode] = useState<'rpm' | 'cpm'>('rpm')
  const [period, setPeriod] = useState<'day' | 'month'>('month')
  const [views, setViews] = useState('300.000')
  const [rpm, setRpm] = useState('8.000')
  const [shorts, setShorts] = useState('500.000')
  const [shortsRpm, setShortsRpm] = useState('300')
  const [cpm, setCpm] = useState('25.000')
  const [monetized, setMonetized] = useState('50')
  const [target, setTarget] = useState('10.000.000')
  const [other, setOther] = useState('')

  const perMonth = period === 'day' ? 30 : 1
  const v = num(views) * perMonth
  const sv = num(shorts) * perMonth
  const effRpm = mode === 'rpm' ? num(rpm) : num(cpm) * (num(monetized) / 100) * 0.55
  const longForm = (v / 1000) * effRpm
  const short = (sv / 1000) * num(shortsRpm)
  const ads = longForm + short
  const month = ads + num(other)
  const need = effRpm > 0 ? Math.max(0, ((num(target) - short - num(other)) / effRpm) * 1000) : 0

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Hitung dari', 'Calculate from')} value={mode} onChange={setMode} options={[{ value: 'rpm', label: 'RPM' }, { value: 'cpm', label: 'CPM' }]} />
        <Segmented label={t('Views per', 'Views per')} value={period} onChange={setPeriod} options={[{ value: 'day', label: t('Hari', 'Day') }, { value: 'month', label: t('Bulan', 'Month') }]} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Views video panjang', 'Long-form views')} value={views} onChange={setViews} />
        {mode === 'rpm' ? (
          <Field label={t('RPM (Rp per 1.000 views)', 'RPM (Rp per 1,000 views)')} value={rpm} onChange={setRpm} />
        ) : (
          <>
            <Field label={t('CPM pengiklan (Rp)', 'Advertiser CPM (Rp)')} value={cpm} onChange={setCpm} />
            <Field label={t('Pemutaran bermonetisasi (%)', 'Monetised playbacks (%)')} value={monetized} onChange={setMonetized} />
          </>
        )}
        <Field label={t('Views Shorts', 'Shorts views')} value={shorts} onChange={setShorts} />
        <Field label={t('RPM Shorts (Rp)', 'Shorts RPM (Rp)')} value={shortsRpm} onChange={setShortsRpm} />
        <Field label={t('Pendapatan lain per bulan (sponsor, membership)', 'Other monthly income (sponsors, members)')} value={other} onChange={setOther} placeholder="0" className="col-span-2" />
      </div>
      {mode === 'rpm' && (
        <div className="flex flex-wrap gap-1.5">
          {NICHES.map((n) => (
            <button key={n.rpm} type="button" onClick={() => setRpm(String(n.rpm))} className={`rounded-full border px-2.5 py-1 text-xs ${num(rpm) === n.rpm ? 'border-brand-2 text-brand-2' : ''}`}>{en ? n.name[1] : n.name[0]} · {rp(n.rpm)}</button>
          ))}
        </div>
      )}
      <Stats cols={4}>
        <Stat label={t('Per hari', 'Per day')} value={rp(month / 30)} />
        <Stat label={t('Per bulan', 'Per month')} value={rp(month)} />
        <Stat label={t('Per tahun', 'Per year')} value={rp(month * 12)} />
        <Stat label={t('RPM efektif', 'Effective RPM')} value={rp(effRpm)} sub={mode === 'cpm' ? t('CPM × % monetisasi × 55%', 'CPM × % monetised × 55%') : undefined} />
      </Stats>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <p className="rounded-xl border p-3">{t('Video panjang', 'Long-form')}: <b>{rp(longForm)}</b> · Shorts: <b>{rp(short)}</b> {t('per bulan', 'a month')}</p>
        <div className="flex items-end gap-2 rounded-xl border p-3">
          <div className="w-40"><Field label={t('Target per bulan (Rp)', 'Monthly target (Rp)')} value={target} onChange={setTarget} /></div>
          <p className="pb-2">{t('butuh', 'needs')} <b>{fmt(Math.ceil(need), 0)}</b> {t('views video panjang per bulan', 'long-form views a month')} (≈ {fmt(Math.ceil(need / 30), 0)}/{t('hari', 'day')})</p>
        </div>
      </div>
      <Note>{t('Perkiraan kasar. RPM sebenarnya tergantung niche, negara penonton, musim iklan (akhir tahun tinggi, Januari rendah) dan panjang video; cek angka RPM aslimu di YouTube Studio > Analytics > Pendapatan. Syarat monetisasi YPP: 1.000 subscriber dan 4.000 jam tayang setahun atau 10 juta views Shorts dalam 90 hari. Penghasilan AdSense termasuk objek pajak.', 'A rough estimate. Real RPM depends on niche, viewer country, ad season (high at year end, low in January) and video length; check your real RPM in YouTube Studio > Analytics > Revenue. YPP requires 1,000 subscribers plus 4,000 watch hours a year or 10 million Shorts views in 90 days. AdSense income is taxable.')}</Note>
    </div>
  )
}
