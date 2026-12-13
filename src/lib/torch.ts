// The phone's flashlight, shared by SOS, Senter and Kaca Pembesar. Browsers
// reach it only through a camera stream: open the back camera, check that its
// track has the `torch` capability, then switch it with applyConstraints.
// Chrome on Android supports it; iPhone browsers and most laptops do not.

export interface Torch {
  track: MediaStreamTrack
  set: (on: boolean) => Promise<void>
  stop: () => void
}

export const hasTorchCapability = (track: MediaStreamTrack) =>
  !!(track.getCapabilities?.() as { torch?: boolean } | undefined)?.torch

/** Turns the torch of a video track on or off (ignored when it has none). */
export function setTrackTorch(track: MediaStreamTrack, on: boolean) {
  return track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }).catch(() => {})
}

/** Opens the back camera just for its torch; null when there is none or access is denied. */
export async function openTorch(): Promise<Torch | null> {
  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
  } catch {
    return null
  }
  const track = stream.getVideoTracks()[0]
  if (!track || !hasTorchCapability(track)) {
    stream.getTracks().forEach((t) => t.stop())
    return null
  }
  return {
    track,
    set: (on) => setTrackTorch(track, on),
    stop: () => {
      void setTrackTorch(track, false)
      stream.getTracks().forEach((t) => t.stop())
    },
  }
}
