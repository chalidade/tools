// Tilt maths and sensor access for the spirit level: no React.

export type Tilt = { x: number; y: number }

/** Sensors exist at all (desktops usually have none, and some report nulls). */
export const hasOrientation = () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window

type PermissionEvent = { requestPermission?: () => Promise<'granted' | 'denied'> }

/** iOS 13+ asks for motion access from a tap; elsewhere this resolves at once. */
export async function askMotion(): Promise<boolean> {
  const O = (window as unknown as { DeviceOrientationEvent?: PermissionEvent }).DeviceOrientationEvent
  const M = (window as unknown as { DeviceMotionEvent?: PermissionEvent }).DeviceMotionEvent
  try {
    if (O?.requestPermission && (await O.requestPermission()) !== 'granted') return false
    if (M?.requestPermission) await M.requestPermission()
  } catch {
    return false
  }
  return true
}

/**
 * Lying flat: the bubble goes to the high side. DeviceOrientation's gamma is
 * positive with the right edge down and beta positive with the top edge up,
 * so the bubble sits at (−gamma, −beta) degrees.
 */
export function flatTilt(beta: number, gamma: number): Tilt {
  // Past ±90° beta the phone is upside down; fold back so the bubble stays sane.
  const b = beta > 90 ? 180 - beta : beta < -90 ? -180 - beta : beta
  return { x: -gamma, y: -b }
}

/**
 * Standing on an edge (screen vertical): the angle of the screen's nearest
 * axis to horizontal, from gravity. It is folded to [−45°, 45°], so it reads
 * the same whichever way gravity's sign is reported (iOS flips it).
 */
export function edgeAngle(gx: number, gy: number): number {
  let a = (Math.atan2(gx, gy) * 180) / Math.PI
  while (a > 45) a -= 90
  while (a <= -45) a += 90
  return a
}

/** Pitch of a surface from two tilts, as a percent grade (for ramps and gutters). */
export const grade = (deg: number) => Math.tan((deg * Math.PI) / 180) * 100

/** Exponential smoothing that copes with a jump across the fold. */
export function smooth(prev: number | null, next: number, k = 0.2) {
  if (prev === null || Math.abs(next - prev) > 30) return next
  return prev + (next - prev) * k
}
