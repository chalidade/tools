// Camera helpers for Kamera, Kaca Pembesar and the protractor: open a stream
// with a chosen camera and size, list cameras, and turn errors into words.

import { tr } from '@/lib/i18n'

export interface CameraOpts {
  deviceId?: string
  facing?: 'user' | 'environment'
  /** Wanted height in px (720, 1080, 2160); the camera gives the nearest it has. */
  height?: number
  audio?: boolean
}

export function openCamera(o: CameraOpts) {
  const h = o.height ?? 1080
  const video: MediaTrackConstraints = {
    height: { ideal: h },
    width: { ideal: Math.round((h * 16) / 9) },
    ...(o.deviceId ? { deviceId: { exact: o.deviceId } } : { facingMode: o.facing ?? 'user' }),
  }
  return navigator.mediaDevices.getUserMedia({ video, audio: o.audio ?? false })
}

/** Cameras on this device; labels appear only after permission was given once. */
export async function listCameras() {
  try {
    return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput')
  } catch {
    return []
  }
}

export const hasCamera = () => !!navigator.mediaDevices?.getUserMedia

export function cameraError(e: unknown) {
  const name = (e as DOMException)?.name
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return tr('Izin kamera ditolak. Klik ikon gembok di samping alamat situs, izinkan Kamera, lalu coba lagi.', 'Camera access was denied. Click the lock icon next to the site address, allow Camera, then try again.')
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return tr('Kamera tidak ditemukan di perangkat ini.', 'No camera was found on this device.')
  if (name === 'NotReadableError') return tr('Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.', 'The camera is in use by another app. Close it and try again.')
  return tr('Kamera tidak bisa dibuka di browser ini.', "The camera can't be opened in this browser.")
}
