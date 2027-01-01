import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { chiCrit } from '@/lib/stats'
import { allocate, cochran, forMean, krejcie, slovin } from './sample'

type Conf = 0.9 | 0.95 | 0.99

export default function UkuranSampel() {
  const t = useT()
  const [pop, setPop] = useState('1200')
  const [e, setE] = useState('5')
  const [conf, setConf] = useState<Conf>(0.95)
  const [p, setP] = useState('50')
  const [sigma, setSigma] = useState('')
  const [strata, setStrata] = useState<{ name: string; size: string }[]>([
    { name: t('Kelas X', 'Grade 10'), size: '420' },
    { name: t('Kelas XI', 'Grade 11'), size: '400' },
    { name: t('Kelas XII', 'Grade 12'), size: '380' },
  ])

  const N = num(pop)
  const moe = Math.max(0, dec(e))
  const err = moe / 100
  const P = Math.min(0.99, Math.max(0.01, dec(p) / 100 || 0.5))
  const sl = slovin(N, err)
  const kr = krejcie(N, conf, err || 0.05, P)
  const co = cochran(conf, err || 0.05, P, N)
  const sd = dec(sigma)
  const mn = sd > 0 && err > 0 ? forMean(conf, sd, moe, N) : NaN
  const up = (x: number) => (Number.isFinite(x) ? Math.ceil(x - 1e-9) : 0)
  const [base, setBase] = useState<'slovin' | 'krejcie' | 'cochran'>('slovin')
  const chosen = base === 'slovin' ? up(sl) : base === 'krejcie' ? Math.round(kr) || 0 : up(co.n)
  const sizes = strata.map((s) => num(s.size))
  const alloc = allocate(chosen, sizes)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Ukuran populasi (N)', 'Population size (N)')} value={pop} onChange={setPop} hint={t('Kosongkan jika tidak diketahui', 'Leave empty if unknown')} />
        <Field label={t('Batas kesalahan (%)', 'Margin of error (%)')} value={e} onChange={setE} />
        <Field label={t('Proporsi dugaan p (%)', 'Expected proportion p (%)')} value={p} onChange={setP} hint={t('50% bila belum ada data (sampel terbesar)', '50% when unknown (largest sample)')} />
      </div>
      <Segmented
        label={t('Tingkat kepercayaan', 'Confidence level')}
        value={conf}
        onChange={setConf}
        options={[
          { value: 0.9, label: '90%' },
          { value: 0.95, label: '95%' },
          { value: 0.99, label: '99%' },
        ]}
      />
      <Stats cols={3}>
        <Stat label="Slovin" value={N && err ? up(sl) : '—'} sub={N && err ? `n = N / (1 + N·e²) = ${fmt(sl)}` : t('butuh N dan batas kesalahan', 'needs N and a margin of error')} />
        <Stat label="Krejcie–Morgan" value={N ? Math.round(kr) : '—'} sub={N ? `χ² = ${fmt(chiCrit(1 - conf, 1), 3)} · ${fmt(kr)}` : t('butuh N', 'needs N')} />
        <Stat
          label={N ? 'Cochran (N)' : t('Cochran / Lemeshow', 'Cochran / Lemeshow')}
          value={up(co.n)}
          sub={`z = ${fmt(co.z, 3)} · n₀ = ${fmt(co.n0)}`}
        />
      </Stats>

      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Untuk menaksir rata-rata (opsional)', 'For estimating a mean (optional)')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('Simpangan baku dugaan (σ)', 'Expected standard deviation (σ)')} value={sigma} onChange={setSigma} hint={t('Dari penelitian sebelumnya atau uji coba', 'From earlier studies or a pilot')} />
          <div className="text-sm">
            <p className="text-xs text-muted-foreground">{t('Batas kesalahan dipakai dalam satuan data', 'Margin of error taken in data units')}: ±{e}</p>
            <p className="mt-1 text-2xl font-semibold">{Number.isFinite(mn) ? up(mn) : '—'}</p>
            <p className="text-xs text-muted-foreground">n = (z·σ / e)²{N ? t(', dikoreksi populasi', ', finite-corrected') : ''}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('Sampel per strata (proporsional)', 'Proportional stratified sample')}</p>
          <Segmented
            label={t('Dasar', 'Based on')}
            value={base}
            onChange={setBase}
            options={[
              { value: 'slovin', label: 'Slovin' },
              { value: 'krejcie', label: 'Krejcie' },
              { value: 'cochran', label: 'Cochran' },
            ]}
          />
        </div>
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="py-1 text-left font-medium">{t('Strata', 'Stratum')}</th>
              <th className="py-1 pr-2 text-right font-medium">{t('Populasi', 'Population')}</th>
              <th className="hidden py-1 text-right font-medium sm:table-cell">{t('Rumus', 'Formula')}</th>
              <th className="py-1 text-right font-medium">{t('Sampel', 'Sample')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {strata.map((s, i) => (
              <tr key={i} className="border-t">
                <td className="py-1 pr-2">
                  <input className={inputCls} value={s.name} onChange={(ev) => setStrata(strata.map((x, j) => (j === i ? { ...x, name: ev.target.value } : x)))} />
                </td>
                <td className="w-24 py-1 sm:w-28 pr-2">
                  <input className={`${inputCls} text-right`} inputMode="numeric" value={s.size} onChange={(ev) => setStrata(strata.map((x, j) => (j === i ? { ...x, size: ev.target.value } : x)))} />
                </td>
                <td className="hidden py-1 text-right text-xs text-muted-foreground tabular-nums sm:table-cell">
                  {sizes[i]}/{sizes.reduce((a, b) => a + b, 0)} × {chosen}
                </td>
                <td className="py-1 text-right font-semibold tabular-nums">{alloc[i]}</td>
                <td className="w-10 text-right">
                  <button type="button" onClick={() => setStrata(strata.filter((_, j) => j !== i))} className="p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setStrata([...strata, { name: `${t('Strata', 'Stratum')} ${strata.length + 1}`, size: '' }])} className="inline-flex items-center gap-1 text-sm text-brand-2">
            <Plus className="size-4" /> {t('Tambah strata', 'Add stratum')}
          </button>
          {sizes.reduce((a, b) => a + b, 0) !== N && N > 0 && (
            <button type="button" onClick={() => setPop(String(sizes.reduce((a, b) => a + b, 0)))} className="text-xs text-muted-foreground underline">
              {t('Jadikan jumlah strata sebagai N', 'Use the strata total as N')}
            </button>
          )}
        </div>
      </div>

      <Note>
        {t(
          'Slovin hanya memakai N dan batas kesalahan (anggap p = 50%, kepercayaan ≈ 95%). Krejcie–Morgan menghasilkan angka tabel Krejcie & Morgan (1970) bila e = 5% dan p = 50%, misalnya N = 1.200 → 291. Hasil dibulatkan ke atas, kecuali Krejcie–Morgan yang dibulatkan biasa seperti tabelnya.',
          'Slovin uses only N and the margin of error (assuming p = 50%, ≈95% confidence). Krejcie–Morgan reproduces the Krejcie & Morgan (1970) table at e = 5% and p = 50%, e.g. N = 1,200 → 291. Results are rounded up, except Krejcie–Morgan, rounded as in its table.',
        )}
      </Note>
    </div>
  )
}
