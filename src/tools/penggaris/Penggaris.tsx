import { useEffect, useRef, useState, type ReactElement } from 'react'
import { Camera, CameraOff, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const KEY = 'penggaris:pxPerMm'
const CARD_MM = 85.6 // ISO/IEC 7810 ID-1: ATM, KTP, SIM
/** CSS assumes 96 px per inch; real screens differ, hence the calibration. */
const DEFAULT_PX_MM = 96 / 25.4

type Mode = 'ruler' | 'protractor'
type Unit = 'cm' | 'in'

function Ruler({ pxMm, unit }: { pxMm: number; unit: Unit }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(800)
  const [mark, setMark] = useState<number | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const ticks: ReactElement[] = []
  if (unit === 'cm') {
    for (let mm = 0; mm * pxMm <= w; mm++) {
      const x = mm * pxMm
      const h = mm % 10 === 0 ? 44 : mm % 5 === 0 ? 30 : 18
      ticks.push(<line key={mm} x1={x} x2={x} y1={0} y2={h} stroke="currentColor" strokeWidth={mm % 10 ? 1 : 1.5} />)
      if (mm % 10 === 0) ticks.push(<text key={`t${mm}`} x={x + 3} y={60} fontSize="13" fill="currentColor">{mm / 10}</text>)
    }
  } else {
    const pxIn = pxMm * 25.4
    for (let s = 0; (s / 16) * pxIn <= w; s++) {
      const x = (s / 16) * pxIn
      const h = s % 16 === 0 ? 44 : s % 8 === 0 ? 34 : s % 4 === 0 ? 26 : s % 2 === 0 ? 18 : 12
      ticks.push(<line key={s} x1={x} x2={x} y1={0} y2={h} stroke="currentColor" strokeWidth={s % 16 ? 1 : 1.5} />)
      if (s % 16 === 0) ticks.push(<text key={`t${s}`} x={x + 3} y={60} fontSize="13" fill="currentColor">{s / 16}</text>)
    }
  }
  const len = mark === null ? null : unit === 'cm' ? `${(mark / pxMm / 10).toFixed(2)} cm` : `${(mark / pxMm / 25.4).toFixed(2)} in`
  return (
    <div className="space-y-2">
      <div
        ref={box}
        className="relative h-24 cursor-crosshair touch-none overflow-hidden border-y bg-amber-100 text-black select-none dark:bg-amber-200"
        onPointerDown={(e) => setMark(e.clientX - e.currentTarget.getBoundingClientRect().left)}
        onPointerMove={(e) => e.buttons && setMark(e.clientX - e.currentTarget.getBoundingClientRect().left)}
      >
        <svg width={w} height={96} className="absolute inset-0">
          {ticks}
          {mark !== null && <line x1={mark} x2={mark} y1={0} y2={96} stroke="#e11d48" strokeWidth={2} />}
        </svg>
      </div>
      <p className="font-mono text-sm">{len ? `▸ ${len}` : ' '}</p>
    </div>
  )
}

function Protractor({ withCamera }: { withCamera: boolean }) {
  const t = useT()
  const [a, setA] = useState(60)
  const [b, setB] = useState(0)
  const [drag, setDrag] = useState<'a' | 'b' | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [camErr, setCamErr] = useState('')

  useEffect(() => {
    if (!withCamera) return
    let stream: MediaStream | null = null
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s
        if (video.current) video.current.srcObject = s
        setCamErr('')
      })
      .catch(() => setCamErr(t('Kamera tidak bisa dibuka.', "The camera couldn't be opened.")))
    return () => stream?.getTracks().forEach((x) => x.stop())
  }, [withCamera, t])

  const angleAt = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 400 - 200
    const y = 220 - ((e.clientY - r.top) / r.height) * 240
    return Math.max(0, Math.min(180, (Math.atan2(Math.max(0, y), x) * 180) / Math.PI))
  }
  const ray = (deg: number, len: number) => ({ x: 200 + len * Math.cos((deg * Math.PI) / 180), y: 220 - len * Math.sin((deg * Math.PI) / 180) })
  const diff = Math.abs(a - b)
  const pa = ray(a, 190)
  const pb = ray(b, 190)
  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-2xl border bg-muted/40">
        {withCamera && <video ref={video} autoPlay playsInline muted className="absolute inset-0 size-full object-cover" />}
        <svg
          ref={svg}
          viewBox="0 0 400 240"
          className="relative block w-full touch-none select-none"
          onPointerDown={(e) => {
            const g = angleAt(e)
            const which = Math.abs(g - a) <= Math.abs(g - b) ? 'a' : 'b'
            setDrag(which)
            ;(which === 'a' ? setA : setB)(Math.round(g * 2) / 2)
            ;(e.target as Element).setPointerCapture?.(e.pointerId)
          }}
          onPointerMove={(e) => drag && (drag === 'a' ? setA : setB)(Math.round(angleAt(e) * 2) / 2)}
          onPointerUp={() => setDrag(null)}
        >
          <path d="M 10 220 A 190 190 0 0 1 390 220 Z" fill="rgba(200,240,74,0.12)" stroke="currentColor" strokeWidth="1.5" className="text-foreground" />
          {[...Array(181)].map((_, d) => {
            const o = ray(d, 190)
            const i = ray(d, d % 10 === 0 ? 172 : d % 5 === 0 ? 178 : 184)
            return <line key={d} x1={i.x} y1={i.y} x2={o.x} y2={o.y} stroke="currentColor" strokeWidth={d % 10 ? 0.6 : 1.2} className="text-foreground" />
          })}
          {[...Array(19)].map((_, k) => {
            const p = ray(k * 10, 160)
            return (
              <text key={k} x={p.x} y={p.y} fontSize="9" textAnchor="middle" dominantBaseline="middle" className="fill-foreground">
                {k * 10}
              </text>
            )
          })}
          <line x1={200} y1={220} x2={pa.x} y2={pa.y} stroke="#e11d48" strokeWidth="2.5" />
          <line x1={200} y1={220} x2={pb.x} y2={pb.y} stroke="#0ea5e9" strokeWidth="2.5" />
          <circle cx={pa.x} cy={pa.y} r="7" fill="#e11d48" />
          <circle cx={pb.x} cy={pb.y} r="7" fill="#0ea5e9" />
          <circle cx={200} cy={220} r="3" className="fill-foreground" />
          <text x={200} y={200} textAnchor="middle" fontSize="22" fontWeight="700" className="fill-foreground font-mono">
            {diff.toFixed(1)}°
          </text>
        </svg>
      </div>
      {camErr && <p className="text-xs text-destructive">{camErr}</p>}
      <p className="text-xs text-muted-foreground">
        {t(
          'Geser titik merah dan biru. Tempelkan pusat busur ke sudut benda, atau nyalakan kamera lalu arahkan HP ke benda (untuk perkiraan).',
          'Drag the red and blue dots. Put the centre on the corner of an object, or turn on the camera and aim the phone at it (for an estimate).',
        )}
      </p>
    </div>
  )
}

export default function Penggaris() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('ruler')
  const [unit, setUnit] = useState<Unit>('cm')
  const [pxMm, setPxMm] = useState(() => Number(localStorage.getItem(KEY)) || DEFAULT_PX_MM)
  const [calibrating, setCalibrating] = useState(false)
  const [cardPx, setCardPx] = useState(pxMm * CARD_MM)
  const [camera, setCamera] = useState(false)
  const calibrated = !!localStorage.getItem(KEY)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Alat', 'Tool')} value={mode} onChange={setMode} options={[{ value: 'ruler', label: t('Penggaris', 'Ruler') }, { value: 'protractor', label: t('Busur derajat', 'Protractor') }]} />
        {mode === 'ruler' && <Segmented label={t('Satuan', 'Unit')} value={unit} onChange={setUnit} options={[{ value: 'cm', label: 'cm' }, { value: 'in', label: t('inci', 'inch') }]} />}
        {mode === 'ruler' && (
          <Button variant="outline" onClick={() => setCalibrating((c) => !c)}>
            <CreditCard /> {t('Kalibrasi', 'Calibrate')}
          </Button>
        )}
        {mode === 'protractor' && (
          <Button variant="outline" onClick={() => setCamera((c) => !c)}>
            {camera ? <CameraOff /> : <Camera />} {camera ? t('Matikan kamera', 'Camera off') : t('Pakai kamera', 'Use camera')}
          </Button>
        )}
      </div>

      {mode === 'ruler' && calibrating && (
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <p className="text-sm">
            {t(
              'Tempelkan kartu ATM, KTP, atau SIM (semuanya 85,6 mm) ke layar di kiri kotak ini, lalu geser sampai kotak sama lebar dengan kartu.',
              'Hold a bank card or ID card (all 85.6 mm wide) against the screen at the left of the box, then slide until the box matches the card.',
            )}
          </p>
          <div className="rounded-xl border-2 border-dashed border-brand-2 bg-brand-2/10" style={{ width: cardPx, height: cardPx * (53.98 / 85.6) }} />
          <input type="range" min={150} max={700} step={0.5} value={cardPx} onChange={(e) => setCardPx(+e.target.value)} className="w-full max-w-xl" aria-label={t('Lebar kartu', 'Card width')} />
          <div className="flex gap-2">
            <Button
              onClick={() => {
                const v = cardPx / CARD_MM
                localStorage.setItem(KEY, String(v))
                setPxMm(v)
                setCalibrating(false)
              }}
            >
              {t('Simpan kalibrasi', 'Save calibration')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                localStorage.removeItem(KEY)
                setPxMm(DEFAULT_PX_MM)
                setCardPx(DEFAULT_PX_MM * CARD_MM)
              }}
            >
              {t('Kembali ke bawaan', 'Reset to default')}
            </Button>
          </div>
        </div>
      )}

      {mode === 'ruler' && (
        <>
          <div className="-mx-4 sm:mx-0">
            <Ruler pxMm={pxMm} unit={unit} />
          </div>
          <p className={cn('text-xs', calibrated ? 'text-muted-foreground' : 'text-amber-600 dark:text-amber-400')}>
            {calibrated
              ? t('Sudah dikalibrasi untuk layar ini. Ketuk penggaris untuk menandai panjang.', 'Calibrated for this screen. Tap the ruler to mark a length.')
              : t('Belum dikalibrasi: ukuran bisa meleset. Kalibrasi sekali dengan kartu ATM supaya tepat.', 'Not calibrated yet, so lengths may be off. Calibrate once with a bank card to make it exact.')}
          </p>
        </>
      )}
      {mode === 'protractor' && <Protractor withCamera={camera} />}
    </div>
  )
}
