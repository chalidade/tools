// How a key is written, and the analysis off the main thread: shared by the
// BPM & Key Finder and the vocal remover's song header.

import { FLATS, SHARPS, pc } from '@/lib/music'
import { tr } from '@/lib/i18n'
import type { Analysis } from './analyze'

// Keys usually written with flats (F major, B♭, … and their relative minors).
const FLAT_MAJORS = new Set([5, 10, 3, 8, 1])
const FLAT_MINORS = new Set([2, 7, 0, 5, 10, 3])

export const usesFlats = (tonic: number, minor: boolean) => (minor ? FLAT_MINORS : FLAT_MAJORS).has(tonic)
export const noteIn = (n: number, flats: boolean) => (flats ? FLATS : SHARPS)[pc(n)]

export function keyName(tonic: number, minor: boolean) {
  const name = noteIn(tonic, usesFlats(tonic, minor))
  return minor ? `${name} minor` : `${name} ${tr('mayor', 'major')}`
}
export const keyShort = (tonic: number, minor: boolean) => noteIn(tonic, usesFlats(tonic, minor)) + (minor ? 'm' : '')

/** The tempo as people write it: whole when it is (nearly) whole, else one decimal. */
export const bpmText = (bpm: number) => (Math.abs(bpm - Math.round(bpm)) < 0.15 ? String(Math.round(bpm)) : bpm.toFixed(1))

/** Below this the beat is a guess (free time, no drums). */
export const STEADY = 0.25

export function analyzeInWorker(samples: Float32Array): Promise<Analysis> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<Analysis>) => {
      resolve(e.data)
      worker.terminate()
    }
    worker.onerror = (e) => {
      reject(e)
      worker.terminate()
    }
    worker.postMessage(samples, [samples.buffer])
  })
}
