import { useState } from 'react'
import { Field, Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { COLORS, byKey, decode, encode, formatOhms, nearestE24, parseOhms, roles, series, type BandCount } from './bands'

const DEFAULT: Record<BandCount, string[]> = {
  3: ['yellow', 'violet', 'red'],
  4: ['yellow', 'violet', 'red', 'gold'],
  5: ['yellow', 'violet', 'black', 'brown', 'brown'],
  6: ['yellow', 'violet', 'black', 'brown', 'brown', 'brown'],
}

function Resistor({ keys }: { keys: string[] }) {
  const n = keys.length
  // body 40–260, last band set apart (tolerance) when there are 4+ bands
  const xs = keys.map((_, i) => (n >= 4 && i === n - 1 ? 222 : 70 + i * (n >= 5 ? 26 : 32)))
  return (
    <svg viewBox="0 0 300 90" className="mx-auto w-full max-w-md" role="img" aria-label={keys.map((k) => byKey(k).en).join(', ')}>
      <line x1="0" y1="45" x2="300" y2="45" stroke="#9ca3af" strokeWidth="5" />
      <rect x="40" y="15" width="220" height="60" rx="26" fill="#e8d3a8" stroke="#b89b66" />
      {keys.map((k, i) => {
        const c = byKey(k)
        return c.key === 'none' ? null : <rect key={i} x={xs[i]} y="15" width="14" height="60" fill={c.hex} stroke={c.key === 'white' ? '#bbb' : 'none'} />
      })}
    </svg>
  )
}

export default function KodeWarnaResistor() {
  const t = useT()
  const lang = useLang()
  const [count, setCount] = useState<BandCount>(4)
  const [keys, setKeys] = useState<string[]>(DEFAULT[4])
  const [value, setValue] = useState('4k7')
  const [tolKey, setTolKey] = useState('gold')

  const name = (k: string) => (lang === 'en' ? byKey(k).en : byKey(k).id)
  const rs = roles(count)
  const d = decode(count, keys)
  const ser = series(d.ohms)

  const ohms = parseOhms(value)
  const enc4 = encode(ohms, 4, tolKey)
  const enc5 = encode(ohms, 5, tolKey === 'gold' ? 'brown' : tolKey)

  const allowed = (role: string) =>
    COLORS.filter((c) => (role === 'digit' ? c.digit !== undefined : role === 'mult' ? c.mult !== undefined : role === 'tol' ? c.tol !== undefined : c.tcr !== undefined))
  const roleName = (r: string, i: number) => (r === 'digit' ? t(`Angka ${i + 1}`, `Digit ${i + 1}`) : r === 'mult' ? t('Pengali', 'Multiplier') : r === 'tol' ? t('Toleransi', 'Tolerance') : t('Koef. suhu', 'Temp. coeff.'))

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <Segmented label={t('Jumlah gelang', 'Bands')} value={count} onChange={(c) => (setCount(c), setKeys(DEFAULT[c]))} options={[3, 4, 5, 6].map((n) => ({ value: n as BandCount, label: String(n) }))} />
        <Resistor keys={keys} />
        <div className="rounded-xl border bg-muted/40 p-4 text-center">
          <p className="text-3xl font-semibold tabular-nums">{formatOhms(d.ohms, locale())}</p>
          <p className="text-sm text-muted-foreground tabular-nums">
            ±{d.tol}% · {formatOhms(d.min, locale())} – {formatOhms(d.max, locale())}
            {d.tcr !== undefined && ` · ${d.tcr} ppm/K`}
            {d.ohms <= 0 ? '' : ser ? ` · ${t('nilai standar', 'standard value')} ${ser}` : ` · ${t('bukan nilai standar; terdekat E24', 'not a standard value; nearest E24')} ${formatOhms(nearestE24(d.ohms), locale())}`}
          </p>
        </div>
        <div className="space-y-3">
          {rs.map((role, i) => (
            <div key={`${count}-${i}`} className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                {t('Gelang', 'Band')} {i + 1} · {roleName(role, i)}
              </p>
              <div className="flex flex-wrap gap-1">
                {allowed(role).map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setKeys(keys.map((k, j) => (j === i ? c.key : k)))}
                    className={cn('flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs', keys[i] === c.key ? 'border-brand-2 ring-2 ring-brand-2' : 'hover:bg-muted')}
                    aria-pressed={keys[i] === c.key}
                  >
                    <span className="size-3.5 rounded-full border" style={{ background: c.hex }} />
                    {name(c.key)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold">{t('Nilai → warna', 'Value → colours')}</h3>
        <div className="grid max-w-md grid-cols-2 gap-3">
          <Field numeric={false} label={t('Nilai (mis. 4k7, 220, 1M)', 'Value (e.g. 4k7, 220, 1M)')} value={value} onChange={setValue} />
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Toleransi', 'Tolerance')}
            <select value={tolKey} onChange={(e) => setTolKey(e.target.value)} className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground">
              {COLORS.filter((c) => c.tol !== undefined).map((c) => (
                <option key={c.key} value={c.key}>
                  ±{c.tol}% ({name(c.key)})
                </option>
              ))}
            </select>
          </label>
        </div>
        {Number.isFinite(ohms) && ohms > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [4, enc4],
              [5, enc5],
            ].map(([n, enc]) => (
              <div key={String(n)} className="space-y-2 rounded-xl border p-3">
                <p className="text-sm font-medium">{t(`${n} gelang`, `${n} bands`)}</p>
                {enc ? (
                  <>
                    <Resistor keys={enc as string[]} />
                    <p className="text-sm">{(enc as string[]).map(name).join(' – ')}</p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('Butuh angka penting lebih banyak dari gelang ini.', 'Needs more significant digits than this band count holds.')}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t('Tulis nilai seperti 470, 4k7, 2R2 atau 1M.', 'Type a value like 470, 4k7, 2R2 or 1M.')}</p>
        )}
      </section>

      <Note>
        {t(
          'Baca dari gelang yang paling dekat ke ujung; gelang toleransi (emas/perak) biasanya agak terpisah di kanan. Kode IEC 60062. Jembatan keledai urutan warna: "Hitam Coklat Merah Oranye Kuning Hijau Biru Ungu Abu Putih" = 0–9.',
          'Read from the band nearest an end; the tolerance band (gold/silver) usually sits apart on the right. Colour code per IEC 60062: black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9.',
        )}
      </Note>
    </div>
  )
}
