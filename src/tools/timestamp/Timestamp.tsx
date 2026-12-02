import { useEffect, useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { fromWallClock, inZone, parseInput, relative, wallClock, ZONES } from './time'

const field =
  'w-full rounded-xl border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

const DEVICE_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone

export default function Timestamp() {
  const t = useT()
  const [now, setNow] = useState(() => Date.now())
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)))
  const [zone, setZone] = useState('Asia/Jakarta')
  const [wall, setWall] = useState(() => wallClock(new Date(), 'Asia/Jakarta'))

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const parsed = parseInput(input)
  const picked = fromWallClock(wall, zone)
  const nowSec = String(Math.floor(now / 1000))

  const rows = parsed
    ? [
        ...ZONES.map((z) => ({ label: z.label, value: inZone(parsed.date, z.zone) })),
        ...(ZONES.some((z) => z.zone === DEVICE_ZONE) ? [] : [{ label: t('Perangkat', 'Device') + ` (${DEVICE_ZONE})`, value: inZone(parsed.date, DEVICE_ZONE) }]),
        { label: 'ISO 8601', value: parsed.date.toISOString() },
        { label: t('Detik', 'Seconds'), value: String(Math.floor(parsed.date.getTime() / 1000)) },
        { label: t('Milidetik', 'Milliseconds'), value: String(parsed.date.getTime()) },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-4">
        <p className="text-xs font-medium text-muted-foreground">{t('Sekarang (Unix, detik)', 'Now (Unix, seconds)')}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums">{nowSec}</span>
          <CopyButton text={nowSec} variant="outline" />
          <CopyButton text={String(now)} variant="outline" label={t('Salin ms', 'Copy ms')} />
        </div>
      </div>

      <section className="space-y-3">
        <h3 className="text-sm font-medium">{t('Timestamp → tanggal', 'Timestamp → date')}</h3>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          aria-label="Timestamp"
          placeholder="1700000000, 1700000000000, 2026-11-20T07:00:00Z"
          className={field}
        />
        {input.trim() && !parsed && <ErrorNote message={t('Bukan timestamp atau tanggal yang dikenali.', 'Not a recognised timestamp or date.')} />}
        {parsed && (
          <>
            <p className="text-sm text-muted-foreground">
              {parsed.unit && t(`Dibaca sebagai ${parsed.unit} · `, `Read as ${parsed.unit} · `)}
              {relative(parsed.date, now)}
            </p>
            <ul className="divide-y rounded-xl border">
              {rows.map((r) => (
                <li key={r.label} className="flex items-center gap-3 px-3 py-2">
                  <span className="w-28 shrink-0 text-xs text-muted-foreground">{r.label}</span>
                  <span className="min-w-0 flex-1 font-mono text-sm break-words">{r.value}</span>
                  <CopyButton text={r.value} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium">{t('Tanggal → timestamp', 'Date → timestamp')}</h3>
        <div className="flex flex-wrap items-end gap-4">
          <input type="datetime-local" step={1} value={wall} onChange={(e) => setWall(e.target.value)} aria-label={t('Tanggal dan jam', 'Date and time')} className={cn(field, 'w-auto')} />
          <Segmented
            label={t('Zona', 'Time zone')}
            value={zone}
            onChange={setZone}
            options={[...ZONES.map((z) => ({ value: z.zone, label: z.label })), ...(ZONES.some((z) => z.zone === DEVICE_ZONE) ? [] : [{ value: DEVICE_ZONE, label: t('Perangkat', 'Device') }])]}
          />
        </div>
        {picked && (
          <ul className="divide-y rounded-xl border">
            {[
              { label: t('Detik', 'Seconds'), value: String(Math.floor(picked.getTime() / 1000)) },
              { label: t('Milidetik', 'Milliseconds'), value: String(picked.getTime()) },
              { label: 'ISO 8601', value: picked.toISOString() },
            ].map((r) => (
              <li key={r.label} className="flex items-center gap-3 px-3 py-2">
                <span className="w-28 shrink-0 text-xs text-muted-foreground">{r.label}</span>
                <span className="min-w-0 flex-1 font-mono text-sm break-words">{r.value}</span>
                <CopyButton text={r.value} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-xs text-muted-foreground">
        {t(
          'Panjang angka menentukan satuannya: 10 digit detik, 13 digit milidetik, 16 mikrodetik, 19 nanodetik. Indonesia tidak memakai jam musim panas, jadi WIB selalu UTC+7, WITA UTC+8, dan WIT UTC+9.',
          'The number of digits decides the unit: 10 digits seconds, 13 milliseconds, 16 microseconds, 19 nanoseconds. Indonesia has no daylight saving: WIB is always UTC+7, WITA UTC+8 and WIT UTC+9.',
        )}
      </p>
    </div>
  )
}
