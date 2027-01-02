import { useEffect, useRef, useState } from 'react'
import { CloudLightning, Trash2, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { locale, useT } from '@/lib/i18n'
import { useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'
import { distanceM, levelOf, SHELTER_KM, trend, type Reading } from './petir'

const MAX = 12

/** Tap at the flash, tap at the thunder: distance of the lightning and a shelter hint. */
export default function JarakPetir() {
  const t = useT()
  const [readings, setReadings] = useSaved<Reading[]>('jarak-petir:v1', () => [], (s) =>
    Array.isArray(s) ? (s as Reading[]).filter((r) => r && typeof r.at === 'number' && typeof r.gapMs === 'number').slice(0, MAX) : [],
  )
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const raf = useRef(0)

  useEffect(() => {
    if (start === null) return
    const loop = () => {
      setNow(performance.now())
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [start])

  const tap = () => {
    if (start === null) {
      setStart(performance.now())
      setNow(performance.now())
      return
    }
    const gapMs = Math.round(performance.now() - start)
    setStart(null)
    setReadings((rs) => [{ id: Math.random().toString(36).slice(2, 8), at: Date.now(), gapMs }, ...rs].slice(0, MAX))
  }

  const fmtKm = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString(locale(), { maximumFractionDigits: 1 })} km`)
  const last = readings[0]
  const lastM = last ? distanceM(last.gapMs) : 0
  const level = last ? levelOf(lastM / 1000) : 'far'
  const tr = trend(readings)
  const liveS = start === null ? 0 : (now - start) / 1000

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
        {t(
          'Perkiraan kasar (kecepatan suara ≈ 343 m/s). Bila guntur terdengar, petir sudah cukup dekat untuk menyambar — jangan menunggu jaraknya kecil.',
          'A rough estimate (speed of sound ≈ 343 m/s). If you can hear thunder, lightning is already close enough to strike — do not wait for the distance to shrink.',
        )}
      </p>

      <button
        type="button"
        onClick={tap}
        className={cn(
          'flex h-44 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 text-2xl font-bold transition-colors select-none',
          start === null ? 'border-yellow-500/60 bg-yellow-400/10' : 'border-red-500 bg-red-500/10',
        )}
      >
        {start === null ? <Zap className="size-10" /> : <CloudLightning className="size-10" />}
        {start === null ? t('Ketuk saat melihat kilat', 'Tap when you see the flash') : t('Ketuk saat guntur terdengar', 'Tap when you hear the thunder')}
        {start !== null && <span className="font-mono text-4xl tabular-nums">{liveS.toFixed(1)} s</span>}
      </button>

      {last && start === null && (
        <div
          className={cn(
            'rounded-2xl border-2 p-4',
            level === 'danger' && 'border-red-600 bg-red-600/10',
            level === 'near' && 'border-amber-500 bg-amber-500/10',
            level === 'far' && 'border-emerald-600/60 bg-emerald-600/10',
          )}
          aria-live="polite"
        >
          <p className="text-sm text-muted-foreground">{(last.gapMs / 1000).toFixed(1)} s</p>
          <p className="text-4xl font-bold">≈ {fmtKm(lastM)}</p>
          <p className="mt-2 text-sm font-medium">
            {level === 'far'
              ? t(`Lebih dari ${SHELTER_KM} km. Tetap waspada dan terus pantau.`, `More than ${SHELTER_KM} km away. Stay alert and keep watching.`)
              : t(
                  `Di dalam ±${SHELTER_KM} km: segera berlindung di bangunan tertutup atau mobil. Jauhi lapangan terbuka, pohon tinggi, air, dan tiang logam. Tunggu 30 menit setelah guntur terakhir.`,
                  `Within about ${SHELTER_KM} km: get into a closed building or a car now. Stay away from open fields, tall trees, water and metal poles. Wait 30 minutes after the last thunder.`,
                )}
          </p>
          {tr !== 'unclear' && (
            <p className="mt-2 text-sm">
              {tr === 'closer' ? t('⚠ Badai tampak mendekat.', '⚠ The storm looks to be getting closer.') : t('Badai tampak menjauh.', 'The storm looks to be moving away.')}
            </p>
          )}
        </div>
      )}

      {readings.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{t('Hitungan terakhir', 'Latest readings')}</p>
            <Button variant="ghost" size="sm" onClick={() => setReadings([])}>
              <Trash2 /> {t('Hapus', 'Clear')}
            </Button>
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {readings.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-muted-foreground">{new Date(r.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                <span className="font-mono tabular-nums">{(r.gapMs / 1000).toFixed(1)} s</span>
                <span className="font-semibold">≈ {fmtKm(distanceM(r.gapMs))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          'Aturan 30-30: bila jeda kilat–guntur ≤ 30 detik (± 10 km), berlindung; boleh keluar 30 menit setelah guntur terakhir. Hitungan tersimpan di perangkat ini saja.',
          '30-30 rule: if the flash-to-thunder gap is 30 s or less (about 10 km), take shelter; go out again 30 minutes after the last thunder. Readings stay on this device.',
        )}
      </p>
    </div>
  )
}
