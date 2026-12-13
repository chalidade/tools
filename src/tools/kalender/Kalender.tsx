import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { Printer } from 'lucide-react'
import { useRoute } from '@/lib/route'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { printElement } from '@/lib/print'
import { Segmented } from '@/components/tool/Segmented'
import { bridgeDays, daysOff, holidayName, longDate, longWeekends, YEARS } from './holidays'

type View = 'month' | 'year' | 'list' | 'long'

const MonthView = lazy(() => import('./MonthView').then((m) => ({ default: m.MonthView })))

const MONTHS = [
  ['Januari', 'January'], ['Februari', 'February'], ['Maret', 'March'], ['April', 'April'], ['Mei', 'May'], ['Juni', 'June'],
  ['Juli', 'July'], ['Agustus', 'August'], ['September', 'September'], ['Oktober', 'October'], ['November', 'November'], ['Desember', 'December'],
] as const
const WEEK = [['M', 'S'], ['S', 'M'], ['S', 'T'], ['R', 'W'], ['K', 'T'], ['J', 'F'], ['S', 'S']] as const

/** What a page's address picks: kalender-2027 → year view of 2027, libur-nasional-2027 → list … */
function fromSlug(slug: string): { year?: number; view?: View; cutiOnly?: boolean } {
  const m = /^(kalender|libur-nasional|cuti-bersama|long-weekend)-(\d{4})$/.exec(slug)
  if (!m) return {}
  const year = Number(m[2])
  const view: View = m[1] === 'kalender' ? 'year' : m[1] === 'long-weekend' ? 'long' : 'list'
  return { year, view, cutiOnly: m[1] === 'cuti-bersama' }
}

export default function Kalender() {
  const t = useT()
  const en = useLang() === 'en'
  const { slug } = useRoute()
  const preset = fromSlug(slug)
  const thisYear = new Date().getFullYear()
  // From December on, people look for next year's calendar.
  const defaultYear = YEARS.includes(thisYear + 1) && new Date().getMonth() === 11 ? thisYear + 1 : YEARS.includes(thisYear) ? thisYear : YEARS[YEARS.length - 1]
  const [year, setYear] = useState(preset.year && YEARS.includes(preset.year) ? preset.year : defaultYear)
  const [view, setView] = useState<View>(preset.view ?? 'month')
  const [withCuti, setWithCuti] = useState(true)
  const sheet = useRef<HTMLDivElement>(null)

  const all = useMemo(() => daysOff(year), [year])
  const shown = withCuti ? all : all.filter((d) => d.kind === 'libur')
  const byDate = useMemo(() => new Map(shown.map((d) => [d.date, d])), [shown])
  const longs = useMemo(() => longWeekends(year, withCuti), [year, withCuti])
  const bridges = useMemo(() => bridgeDays(year, withCuti), [year, withCuti])
  const libur = all.filter((d) => d.kind === 'libur').length
  const cuti = all.filter((d) => d.kind === 'cuti').length
  const name = (n: string) => holidayName(n, en)

  const list = (kind: 'libur' | 'cuti') => (
    <ul className="divide-y rounded-xl border text-sm">
      {all
        .filter((d) => d.kind === kind)
        .map((d) => (
          <li key={d.date} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 px-3 py-2">
            <span className={cn('font-medium tabular-nums', kind === 'libur' ? 'text-destructive print-red' : 'text-amber-600 dark:text-amber-400 print-amber')}>{longDate(d.date, en)}</span>
            <span>{name(d.name)}</span>
          </li>
        ))}
    </ul>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Tampilan', 'View')}
          value={view}
          onChange={setView}
          options={[
            { value: 'month', label: t('Bulan', 'Month') },
            { value: 'year', label: t('Setahun', 'Year') },
            { value: 'list', label: t('Daftar libur', 'Holiday list') },
            { value: 'long', label: t('Long weekend', 'Long weekends') },
          ]}
        />
        {view !== 'month' && (
          <>
          <Segmented label={t('Tahun', 'Year')} value={year} onChange={setYear} options={YEARS.map((y) => ({ value: y, label: String(y) }))} />
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={withCuti} onChange={(e) => setWithCuti(e.target.checked)} className="size-4 accent-primary" />
          {t('Hitung cuti bersama', 'Count joint leave days')}
        </label>
        <button
          type="button"
          onClick={() => sheet.current && printElement(sheet.current, view === 'year' ? 'landscape' : 'portrait')}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
        >
          <Printer className="size-4" />
          {t('Cetak / simpan PDF', 'Print / save as PDF')}
        </button>
          </>
        )}
      </div>

      {view === 'month' && (
        <Suspense fallback={null}>
          <MonthView />
        </Suspense>
      )}
      <div ref={sheet} className={cn('space-y-4', view === 'month' && 'hidden')}>
        <div>
          <h2 className="text-lg font-semibold">
            {view === 'year' ? t(`Kalender ${year}`, `${year} Calendar`) : view === 'list' ? t(`Libur Nasional & Cuti Bersama ${year}`, `Indonesian Public Holidays ${year}`) : t(`Long Weekend ${year}`, `Long Weekends ${year}`)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(`${libur} libur nasional dan ${cuti} cuti bersama, menurut SKB 3 Menteri.`, `${libur} public holidays and ${cuti} joint leave days, per the joint ministerial decree (SKB 3 Menteri).`)}
          </p>
        </div>

        {view === 'year' && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4">
              {MONTHS.map((mn, m) => {
                const first = new Date(Date.UTC(year, m, 1)).getUTCDay()
                const count = new Date(Date.UTC(year, m + 1, 0)).getUTCDate()
                const cells = [...Array(first).fill(0), ...Array.from({ length: count }, (_, i) => i + 1)]
                const monthOff = shown.filter((d) => Number(d.date.slice(5, 7)) === m + 1)
                return (
                  <div key={m} className="break-inside-avoid space-y-1.5">
                    <p className="text-sm font-semibold">{mn[en ? 1 : 0]}</p>
                    <div className="grid grid-cols-7 text-center text-[11px] tabular-nums">
                      {WEEK.map((w, i) => (
                        <span key={i} className={cn('py-0.5 text-muted-foreground', i === 0 && 'text-destructive print-red')}>
                          {w[en ? 1 : 0]}
                        </span>
                      ))}
                      {cells.map((d, i) => {
                        if (!d) return <span key={`e${i}`} />
                        const iso = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                        const h = byDate.get(iso)
                        const sunday = (first + d - 1) % 7 === 0
                        return (
                          <span
                            key={iso}
                            title={h ? name(h.name) : undefined}
                            className={cn(
                              'rounded py-0.5',
                              h?.kind === 'libur' && 'bg-destructive/15 font-semibold text-destructive print-red',
                              h?.kind === 'cuti' && 'bg-amber-500/15 font-semibold text-amber-600 dark:text-amber-400 print-amber',
                              !h && sunday && 'text-destructive print-red',
                            )}
                          >
                            {d}
                          </span>
                        )
                      })}
                    </div>
                    {monthOff.length > 0 && (
                      <ul className="space-y-0.5 text-[11px] leading-snug text-muted-foreground">
                        {monthOff.map((h) => (
                          <li key={h.date}>
                            <span className={cn('font-semibold tabular-nums', h.kind === 'libur' ? 'text-destructive print-red' : 'text-amber-600 dark:text-amber-400 print-amber')}>{Number(h.date.slice(8))}</span> {name(h.name)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span><span className="font-semibold text-destructive print-red">■</span> {t('Libur nasional & Minggu', 'Public holiday & Sunday')}</span>
              {withCuti && <span><span className="font-semibold text-amber-600 dark:text-amber-400 print-amber">■</span> {t('Cuti bersama', 'Joint leave')}</span>}
            </p>
          </>
        )}

        {view === 'list' && (
          <div className="space-y-4">
            {(preset.cutiOnly ? (['cuti', 'libur'] as const) : (['libur', 'cuti'] as const)).map((kind) => (
              <section key={kind} className="space-y-2">
                <h3 className="text-sm font-semibold">
                  {kind === 'libur' ? t(`Libur nasional ${year}`, `Public holidays ${year}`) : t(`Cuti bersama ${year}`, `Joint leave ${year}`)}
                </h3>
                {list(kind)}
              </section>
            ))}
          </div>
        )}

        {view === 'long' && (
          <div className="space-y-4">
            <section className="space-y-2">
              <h3 className="text-sm font-semibold">{t('Libur panjang (3 hari atau lebih)', 'Long weekends (3 days or more)')}</h3>
              <ul className="divide-y rounded-xl border text-sm">
                {longs.map((w) => (
                  <li key={w.from} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 px-3 py-2">
                    <span className="font-medium tabular-nums">
                      {longDate(w.from, en)} – {longDate(w.to, en)}
                    </span>
                    <span>
                      <span className="font-semibold text-destructive print-red">{t(`${w.days} hari`, `${w.days} days`)}</span> · {w.names.map(name).join(', ')}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            {bridges.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-sm font-semibold">{t('Hari kejepit: ambil cuti 1 hari', 'Bridge days: take 1 day of leave')}</h3>
                <ul className="divide-y rounded-xl border text-sm">
                  {bridges.map((b) => (
                    <li key={b.date} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 px-3 py-2">
                      <span className="font-medium tabular-nums">{t('Cuti', 'Leave on')} {longDate(b.date, en)}</span>
                      <span>
                        → <span className="font-semibold text-destructive print-red">{t(`${b.days} hari libur`, `${b.days} days off`)}</span> ({longDate(b.from, en)} – {longDate(b.to, en)})
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          {t(
            'Sumber: SKB Menteri Agama, Menteri Ketenagakerjaan, dan Menteri PANRB tentang hari libur nasional dan cuti bersama. Tanggal hari besar Islam bisa bergeser mengikuti sidang isbat; cuti bersama untuk ASN, swasta mengikuti kebijakan perusahaan.',
            'Source: joint decree of the Ministers of Religious Affairs, Manpower and Administrative Reform (SKB 3 Menteri). Islamic holidays can move after the official moon sighting; joint leave applies to civil servants, private employers set their own policy.',
          )}
        </p>
      </div>
    </div>
  )
}
