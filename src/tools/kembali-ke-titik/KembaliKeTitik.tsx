import { useEffect, useRef, useState } from 'react'
import { Compass, Crosshair, MapPin, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { locale, useT } from '@/lib/i18n'
import { norm360, useCompass } from '@/lib/compass'
import { useWakeLock } from '@/lib/alarm'
import { cn } from '@/lib/utils'
import { bearingDeg, cardinal, distanceM, formatDistance, type Pt } from './geo'

interface Saved extends Pt {
  id: string
  name: string
  /** GPS accuracy (m) when it was saved */
  acc: number
  at: number
}
interface Fix extends Pt {
  acc: number
}

const KEY = 'kembali-ke-titik:v1'
const load = (): Saved[] => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(s) ? s.filter((p) => p && typeof p.lat === 'number' && typeof p.lng === 'number') : []
  } catch {
    return []
  }
}
const inputCls = 'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Saves named spots on this device and points an arrow back to one of them. */
export default function KembaliKeTitik() {
  const t = useT()
  const [points, setPoints] = useState<Saved[]>(load)
  const [target, setTarget] = useState<string | null>(() => load()[0]?.id ?? null)
  const [name, setName] = useState('')
  const [fix, setFix] = useState<Fix | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const compass = useCompass()
  const watch = useRef<number | null>(null)

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(points)), [points])
  const stopWatch = () => {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current)
    watch.current = null
    setTracking(false)
  }
  useEffect(() => () => { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current) }, [])

  const [tracking, setTracking] = useState(false)
  useWakeLock(tracking)

  const track = () => {
    if (!navigator.geolocation) {
      setError(t('Perangkat ini tidak mendukung lokasi.', 'This device does not support geolocation.'))
      return
    }
    if (watch.current !== null) return
    setError('')
    setTracking(true)
    watch.current = navigator.geolocation.watchPosition(
      (p) => setFix({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      (e) => {
        stopWatch()
        setError(e.code === 1 ? t('Izin lokasi ditolak. Izinkan lokasi untuk situs ini.', 'Location permission denied. Allow location for this site.') : t('Lokasi belum didapat. Coba di tempat terbuka.', 'No location yet. Try somewhere open.'))
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
    )
  }

  const saveHere = () => {
    if (!navigator.geolocation) {
      setError(t('Perangkat ini tidak mendukung lokasi.', 'This device does not support geolocation.'))
      return
    }
    setSaving(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const id = Math.random().toString(36).slice(2, 9)
        const label = name.trim() || t(`Titik ${points.length + 1}`, `Point ${points.length + 1}`)
        setPoints((ps) => [...ps, { id, name: label, lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, at: Date.now() }])
        setTarget(id)
        setName('')
        setSaving(false)
        track()
      },
      (e) => {
        setSaving(false)
        setError(e.code === 1 ? t('Izin lokasi ditolak. Izinkan lokasi untuk situs ini.', 'Location permission denied. Allow location for this site.') : t('Lokasi belum didapat. Coba di tempat terbuka.', 'No location yet. Try somewhere open.'))
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    )
  }

  const remove = (id: string) => {
    setPoints((ps) => ps.filter((p) => p.id !== id))
    if (target === id) setTarget(null)
  }

  const dest = points.find((p) => p.id === target) ?? null
  const dist = fix && dest ? distanceM(fix, dest) : null
  const bearing = fix && dest ? bearingDeg(fix, dest) : null
  const turn = bearing !== null && compass.heading !== null ? norm360(bearing - compass.heading) : null
  const near = dist !== null && fix && dest ? dist <= Math.max(10, fix.acc, dest.acc) : false
  const fmt = dist === null ? null : formatDistance(dist)
  const num = (n: number) => n.toLocaleString(locale())

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-xl border bg-muted/40 p-4">
        <p className="text-sm font-medium">{t('Simpan tempat ini', 'Save this spot')}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className={inputCls}
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Nama, mis. Mobil, Tenda, Titik kumpul', 'Name, e.g. Car, Tent, Meeting point')}
            aria-label={t('Nama titik', 'Point name')}
          />
          <Button onClick={saveHere} disabled={saving} className="shrink-0">
            <MapPin /> {saving ? t('Mencari lokasi…', 'Locating…') : t('Simpan lokasiku', 'Save my location')}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t('Titik disimpan di perangkat ini saja, tidak dikirim ke mana pun.', 'Points stay on this device and are never sent anywhere.')}</p>
      </section>

      {points.length > 0 && (
        <section className="space-y-2">
          <p className="text-sm font-medium">{t('Titik tersimpan', 'Saved points')}</p>
          <ul className="space-y-2">
            {points.map((p) => (
              <li key={p.id} className={cn('flex items-center gap-2 rounded-xl border p-2 pl-3', p.id === target && 'border-brand-2 bg-brand-2/10')}>
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setTarget(p.id)} aria-pressed={p.id === target}>
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {new Date(p.at).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })} · ±{Math.round(p.acc)} m
                  </span>
                </button>
                <button type="button" onClick={() => remove(p.id)} className="rounded-lg p-2 text-muted-foreground hover:text-destructive" aria-label={t(`Hapus ${p.name}`, `Delete ${p.name}`)}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {dest && (
        <section className="flex flex-col items-center gap-4 rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">
            {t('Menuju', 'Heading to')} <span className="font-medium text-foreground">{dest.name}</span>
          </p>

          {!fix && (
            <Button onClick={track}>
              <Crosshair /> {t('Mulai arahkan', 'Start guiding')}
            </Button>
          )}

          {fix && fmt && bearing !== null && (
            <>
              <div className="text-center">
                <p className="text-4xl font-semibold tabular-nums">
                  {num(fmt.value)} {fmt.unit}
                </p>
                <p className="text-sm text-muted-foreground">
                  {Math.round(bearing)}° {t(...cardinal(bearing))} · GPS ±{Math.round(fix.acc)} m
                </p>
              </div>
              <div className="relative flex size-56 items-center justify-center rounded-full border-4 border-border" role="img" aria-label={t('Panah menuju titik', 'Arrow towards the point')}>
                <span className="absolute left-1/2 top-1 -translate-x-1/2 text-xs font-semibold text-muted-foreground">{turn === null ? 'N' : t('Depan', 'Ahead')}</span>
                <div className="transition-transform duration-200" style={{ transform: `rotate(${turn ?? bearing}deg)` }}>
                  <svg viewBox="0 0 24 24" className={cn('size-32', near ? 'text-muted-foreground' : 'text-brand-2')} fill="currentColor" aria-hidden>
                    <path d="M12 2 4.5 20.5 12 16.5l7.5 4z" />
                  </svg>
                </div>
              </div>
              {near ? (
                <p className="text-center text-sm font-medium">{t('Kamu sudah di sekitar titik ini.', 'You are at this point.')}</p>
              ) : turn === null ? (
                <p className="text-center text-sm text-muted-foreground">
                  {t('Tanpa kompas, panah menunjuk arah dari utara (atas = utara). Aktifkan kompas HP agar panah mengikuti arah HP.', 'Without the compass the arrow points from north (up = north). Turn on the phone compass so it follows the way the phone faces.')}
                </p>
              ) : null}
              {!compass.live && (
                <Button variant="outline" onClick={compass.start}>
                  <Compass /> {t('Aktifkan kompas HP', 'Turn on phone compass')}
                </Button>
              )}
            </>
          )}
          {tracking && !fix && <p className="text-sm text-muted-foreground">{t('Mencari lokasi…', 'Locating…')}</p>}
        </section>
      )}

      {compass.poorAccuracy && (
        <ErrorNote message={t('Sensor kompas kurang akurat. Kalibrasi dengan menggerakkan HP membentuk angka 8, dan jauhkan dari logam dan magnet.', 'The compass sensor is not accurate. Calibrate by moving the phone in a figure-8, and keep it away from metal and magnets.')} />
      )}
      {compass.error && <ErrorNote message={compass.error} />}
      {error && <ErrorNote message={error} />}

      <p className="text-xs text-muted-foreground">
        {t(
          'Kompas HP perlu dikalibrasi (gerakkan membentuk angka 8) dan bisa meleset beberapa derajat, apalagi dekat logam atau di dalam gedung. Jarak dan arah memakai GPS yang bisa meleset puluhan meter di bawah atap, di antara gedung tinggi, atau di hutan; angka akurasi GPS ditampilkan di atas. Jangan jadikan satu-satunya penunjuk arah di medan berbahaya: bawa peta, kompas, dan tanda jalan. Layar dijaga tetap menyala selama memandu, dan situs ini harus tetap terbuka.',
          'A phone compass needs calibrating (move it in a figure-8) and can be off by several degrees, especially near metal or indoors. Distance and direction come from GPS, which can be off by tens of metres under a roof, between tall buildings or in forest; the GPS accuracy is shown above. Do not rely on it alone in dangerous terrain: carry a map, a compass and trail markers. The screen stays on while guiding, and this page must stay open.',
        )}
      </p>
    </div>
  )
}
