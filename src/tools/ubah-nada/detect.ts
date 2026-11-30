// The song's key, found with Deteksi BPM & Kunci Lagu's analysis in its worker.

import { decodeToMono, type Analysis } from '../bpm-key/analyze'

export async function detectKey(file: File): Promise<Analysis['key'] | null> {
  const samples = await decodeToMono(file)
  if (samples.length < 8 * 11025) return null
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../bpm-key/worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<Analysis>) => {
      resolve(e.data.keyConfidence >= 0.35 ? e.data.key : null)
      worker.terminate()
    }
    worker.onerror = (e) => {
      reject(e)
      worker.terminate()
    }
    worker.postMessage(samples, [samples.buffer])
  })
}
