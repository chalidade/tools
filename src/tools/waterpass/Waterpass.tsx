import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Crosshair, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { useRoute } from '@/lib/route'
import { useT } from '@/lib/i18n'
import { useWakeLock } from '@/lib/alarm'
import { cn } from '@/lib/utils'
import { askMotion, edgeAngle, flatTilt, grade, hasOrientation, smooth, type Tilt } from './level'

const Desibel = lazy(() => import('./Desibel'))

type Tab = 'level' | 'db'
type Mode = 'flat' | 'edge'
const KEY = 'waterpass:offset'

function loadOffset(): { flat: Tilt; edge: number } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v?.flat && typeof v.edge === 'number') return v
  } catch {
    // ignore
  }
  return { flat: { x: 0, y: 0 }, edge: 0 }
}

function Level() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('flat')
  const [on, setOn] = useState(false)
  const [error, setError] = useState('')
  const [flat, setFlat] = useState<Tilt | null>(null)
  const [edge, setEdge] = useState<number | null>(null)
  const [offset, setOffset] = useState(loadOffset)
  const [locked, setLocked] = useState<number | null>(null)
  const raw = useRef<{ flat: Tilt | null; edge: number | null }>({ flat: null, edge: null })
  const gotData = useRef(false)
  useWakeLock(on)

  useEffect(() => {
    if (!on) return
    let sx: number | null = null
    let sy: number | null = null
    let se: number | null = null
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return
      gotData.current = true
      const tl = flatTilt(e.beta, e.gamma)
      sx = smooth(sx, tl.x)
      sy = smooth(sy, tl.y)
      raw.current.flat = { x: sx, y: sy }
      setFlat({ x: sx, y: sy })
    }
    const onMotion = (e: DeviceMotionEvent) => {
      const g = e.accelerationIncludingGravity
      if (!g || g.x === null || g.y === null) return
      gotData.current = true
      se = smooth(se, edgeAngle(g.x, g.y))
      raw.current.edge = se
      setEdge(se)
    }
    window.addEventListener('deviceorientation', onOrient)
    window.addEventListener('devicemotion', onMotion)
    const check = window.setTimeout(() => {
      if (!gotData.current)
        setError(
          t(
            'Sensor kemiringan tidak mengirim data. Waterpass butuh HP atau tablet dengan sensor gerak (laptop biasanya tidak punya).',
            'The tilt sensor sends no data. The level needs a phone or tablet with motion sensors (laptops usually have none).',
          ),
        )
    }, 2500)
    return () => {
      window.removeEventListener('deviceorientation', onOrient)
      window.removeEventListener('devicemotion', onMotion)
      window.clearTimeout(check)
    }
  }, [on, t])

  async function start() {
    setError('')
    if (!hasOrientation()) {
      setError(t('Browser ini tidak punya akses sensor kemiringan.', 'This browser has no access to tilt sensors.'))
      return
    }
    if (!(await askMotion())) {
      setError(t('Izin sensor gerak ditolak. Izinkan "Gerakan & Orientasi" lalu coba lagi.', 'Motion access was denied. Allow "Motion & Orientation" and try again.'))
      return
    }
    setOn(true)
  }

  function calibrate() {
    const next = {
      flat: raw.current.flat ?? offset.flat,
      edge: raw.current.edge ?? offset.edge,
    }
    if (mode === 'flat') next.edge = offset.edge
    else next.flat = offset.flat
    setOffset(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }
  function resetCalibration() {
    const zero = { flat: { x: 0, y: 0 }, edge: 0 }
    setOffset(zero)
    localStorage.removeItem(KEY)
  }

  const fx = flat ? flat.x - offset.flat.x : 0
  const fy = flat ? flat.y - offset.flat.y : 0
  const total = Math.hypot(fx, fy)
  const ea = edge !== null ? edge - offset.edge : 0
  const shown = locked ?? (mode === 'flat' ? total : ea)
  const level = Math.abs(mode === 'flat' ? total : ea) < 0.5
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v))

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Posisi HP', 'Phone position')}
        value={mode}
        onChange={(m) => {
          setMode(m)
          setLocked(null)
        }}
        options={[
          { value: 'flat', label: t('Rebah (meja, lantai)', 'Flat (table, floor)') },
          { value: 'edge', label: t('Berdiri di sisi (rak, bingkai)', 'On its edge (shelf, frame)') },
        ]}
      />

      {!on ? (
        <div className="space-y-3 rounded-xl border p-6 text-center">
          <p className="text-sm text-muted-foreground">
            {t('Letakkan HP di permukaan yang mau dicek, lalu mulai.', 'Put the phone on the surface you want to check, then start.')}
          </p>
          <Button size="lg" onClick={() => void start()} className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
            <Crosshair /> {t('Mulai waterpass', 'Start the level')}
          </Button>
        </div>
      ) : mode === 'flat' ? (
        <div className="flex flex-col items-center gap-4">
          <div className={cn('relative aspect-square w-full max-w-80 rounded-full border-4 transition-colors', level ? 'border-brand-2 bg-brand-2/10' : 'bg-muted/40')}>
            <div className="absolute inset-[35%] rounded-full border border-dashed border-muted-foreground/50" />
            <div className="absolute top-1/2 left-0 h-px w-full bg-border" />
            <div className="absolute top-0 left-1/2 h-full w-px bg-border" />
            <div
              className={cn('absolute size-[22%] rounded-full shadow-lg transition-transform duration-75', level ? 'bg-brand-fill' : 'bg-amber-400')}
              style={{
                left: '39%',
                top: '39%',
                transform: `translate(${clamp(fx, 20) * 7.5}%, ${clamp(fy, 20) * 7.5}%)`,
              }}
            />
          </div>
          <div className="grid w-full max-w-80 grid-cols-2 gap-2 text-center text-sm">
            <p className="rounded-lg border p-2">
              <span className="block text-xs text-muted-foreground">{t('Kiri–kanan', 'Left–right')}</span>
              <span className="text-lg font-semibold tabular-nums">{Math.abs(fx).toFixed(1)}°</span>
            </p>
            <p className="rounded-lg border p-2">
              <span className="block text-xs text-muted-foreground">{t('Depan–belakang', 'Front–back')}</span>
              <span className="text-lg font-semibold tabular-nums">{Math.abs(fy).toFixed(1)}°</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className={cn('relative h-16 w-full max-w-md overflow-hidden rounded-full border-4 transition-colors', level ? 'border-brand-2 bg-brand-2/10' : 'bg-muted/40')}>
            <div className="absolute inset-y-0 left-[42%] w-[16%] border-x border-dashed border-muted-foreground/50" />
            <div
              className={cn('absolute top-1/2 h-9 w-[14%] -translate-y-1/2 rounded-full shadow transition-transform duration-75', level ? 'bg-brand-fill' : 'bg-amber-400')}
              style={{ left: '43%', transform: `translate(${clamp(-ea, 10) * 30}%, -50%)` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">{t('Sandarkan sisi panjang HP ke benda yang dicek.', 'Rest the long side of the phone on the object.')}</p>
        </div>
      )}

      {on && (
        <>
          <div className="text-center" aria-live="polite">
            <p className={cn('text-5xl font-semibold tabular-nums', level && 'text-brand-2')}>{Math.abs(shown).toFixed(1)}°</p>
            <p className="text-sm text-muted-foreground">
              {level ? t('Rata', 'Level') : t(`kemiringan ${Math.abs(grade(shown)).toFixed(1)}%`, `${Math.abs(grade(shown)).toFixed(1)}% grade`)}
              {locked !== null && ` · ${t('dikunci', 'held')}`}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={() => setLocked(locked === null ? (mode === 'flat' ? total : ea) : null)}>
              {locked === null ? t('Kunci angka', 'Hold reading') : t('Lepas', 'Release')}
            </Button>
            <Button variant="outline" onClick={calibrate}>
              {t('Kalibrasi di sini', 'Calibrate here')}
            </Button>
            <Button variant="ghost" onClick={resetCalibration}>
              <RotateCcw /> {t('Reset kalibrasi', 'Reset calibration')}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'Kalibrasi: taruh HP di permukaan yang pasti rata (atau ukur, putar HP 180°, lalu ambil tengahnya), tekan Kalibrasi di sini. Casing yang tebal atau kamera yang menonjol membuat HP tidak rebah sempurna.',
              'Calibrate: put the phone on a surface you know is level (or measure, turn the phone 180° and take the middle), then press Calibrate here. A thick case or a raised camera bump keeps the phone from lying flat.',
            )}
          </p>
        </>
      )}

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/** Spirit level from the motion sensors, plus a sound level meter from the microphone. */
export default function Waterpass() {
  const t = useT()
  const { slug } = useRoute()
  const [tab, setTab] = useState<Tab>(slug === 'meter-desibel' ? 'db' : 'level')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Alat', 'Tool')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'level', label: t('Waterpass', 'Spirit level') },
          { value: 'db', label: t('Meter desibel', 'Decibel meter') },
        ]}
      />
      {tab === 'level' ? (
        <Level />
      ) : (
        <Suspense fallback={null}>
          <Desibel />
        </Suspense>
      )}
    </div>
  )
}
