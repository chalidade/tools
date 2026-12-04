// Microphone helpers shared by the music tools that record short takes
// (samples for pads and soundboard buttons, loop layers, karaoke vocals).

import { tr } from '@/lib/i18n'
import { canRecord, pickMimeType } from '@/tools/audio-recorder/recorder'

export { canRecord }

/** Raw microphone: no echo cancelling, noise suppression or auto gain (they mangle music). */
export function openMic() {
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  })
}

export function micError(e: unknown) {
  const name = (e as DOMException)?.name
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return tr(
      'Izin mikrofon ditolak. Klik ikon gembok di samping alamat situs, izinkan Mikrofon, lalu coba lagi.',
      'Microphone access was denied. Click the lock icon next to the site address, allow Microphone, then try again.',
    )
  if (name === 'NotFoundError' || name === 'OverconstrainedError')
    return tr('Tidak ada mikrofon yang terdeteksi di perangkat ini.', 'No microphone was detected on this device.')
  return tr('Mikrofon tidak bisa dibuka di browser ini.', "The microphone can't be opened in this browser.")
}

/** One MediaRecorder take from the microphone. */
export class MicTake {
  private chunks: Blob[] = []
  private stream: MediaStream
  private rec: MediaRecorder
  private constructor(stream: MediaStream, rec: MediaRecorder) {
    this.stream = stream
    this.rec = rec
    rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data)
  }

  static async start(stream?: MediaStream) {
    const s = stream ?? (await openMic())
    const mime = pickMimeType()
    const rec = new MediaRecorder(s, mime ? { mimeType: mime } : undefined)
    const take = new MicTake(s, rec)
    rec.start(250)
    return take
  }

  stop(keepStream = false): Promise<Blob> {
    return new Promise((resolve) => {
      this.rec.onstop = () => {
        if (!keepStream) this.stream.getTracks().forEach((t) => t.stop())
        resolve(new Blob(this.chunks, { type: this.rec.mimeType || 'audio/webm' }))
      }
      if (this.rec.state === 'inactive') this.rec.onstop(new Event('stop'))
      else this.rec.stop()
    })
  }
}

/** Decodes a take and drops the silence before the first sound (above about −40 dB). */
export async function decodeTrimmed(ctx: BaseAudioContext, blob: Blob, threshold = 0.01) {
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer())
  const ch = buf.getChannelData(0)
  let start = 0
  while (start < ch.length && Math.abs(ch[start]) < threshold) start++
  start = Math.max(0, start - Math.round(buf.sampleRate * 0.005))
  if (start === 0 || start >= ch.length - 1) return buf
  const out = new AudioBuffer({ length: buf.length - start, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate })
  for (let c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(start), c)
  return out
}
