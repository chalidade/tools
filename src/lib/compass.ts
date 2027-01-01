import { useCallback, useEffect, useRef, useState } from 'react'
import { tr } from '@/lib/i18n'

// The phone's compass through DeviceOrientationEvent, shared by the Qibla and
// "return to point" tools. iOS asks permission and reports webkitCompassHeading;
// Android reports an absolute alpha.

interface IOSOrientation {
  requestPermission?: () => Promise<'granted' | 'denied'>
}
type OrientationEvt = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number }

export const norm360 = (a: number) => ((a % 360) + 360) % 360

/** Compass heading in degrees (0 = north, clockwise); `start()` must come from a tap (iOS permission). */
export function useCompass() {
  const [heading, setHeading] = useState<number | null>(null)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [live, setLive] = useState(false)
  const [error, setError] = useState('')
  const stop = useRef<(() => void) | null>(null)
  const got = useRef(false)

  useEffect(() => () => stop.current?.(), [])

  const start = useCallback(async () => {
    setError('')
    const Ctor = window.DeviceOrientationEvent as unknown as IOSOrientation | undefined
    if (!Ctor) {
      setError(tr('Perangkat ini tidak punya sensor arah. Pakai sudut di atas dengan kompas lain.', 'This device has no orientation sensor. Use the bearing above with another compass.'))
      return
    }
    if (typeof Ctor.requestPermission === 'function') {
      try {
        if ((await Ctor.requestPermission()) !== 'granted') {
          setError(tr('Izin sensor ditolak. Izinkan "Gerak & Orientasi" di pengaturan Safari.', 'Sensor permission denied. Allow "Motion & Orientation" in Safari settings.'))
          return
        }
      } catch {
        setError(tr('Izin sensor tidak bisa diminta.', 'Could not ask for sensor permission.'))
        return
      }
    }
    stop.current?.()
    got.current = false
    const onEvent = (e: Event) => {
      const o = e as OrientationEvt
      if (typeof o.webkitCompassHeading === 'number') {
        got.current = true
        setHeading(norm360(o.webkitCompassHeading))
        setAccuracy(o.webkitCompassAccuracy ?? null)
      } else if (o.alpha !== null && (o.absolute || e.type === 'deviceorientationabsolute')) {
        got.current = true
        setHeading(norm360(360 - o.alpha))
        setAccuracy(null)
      }
    }
    window.addEventListener('deviceorientationabsolute', onEvent, true)
    window.addEventListener('deviceorientation', onEvent, true)
    stop.current = () => {
      window.removeEventListener('deviceorientationabsolute', onEvent, true)
      window.removeEventListener('deviceorientation', onEvent, true)
    }
    setLive(true)
    setTimeout(() => {
      if (!got.current) setError(tr('Tidak ada data kompas dari perangkat. Coba di HP, bukan komputer.', 'No compass data from the device. Try on a phone, not a computer.'))
    }, 3000)
  }, [])

  /** True when the sensor reports it is poorly calibrated (iOS only). */
  const poorAccuracy = accuracy !== null && (accuracy < 0 || accuracy > 25)
  return { heading, accuracy, live, error, start, poorAccuracy }
}
