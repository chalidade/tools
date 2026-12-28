import { findBeats, type Beats } from './beats'

export interface BeatRequest {
  samples: Float32Array
  bpm?: number
}

self.onmessage = (e: MessageEvent<BeatRequest>) => self.postMessage(findBeats(e.data.samples, e.data.bpm) satisfies Beats)
