/// <reference lib="webworker" />
import { hashImage } from './hash-image'

export interface HashJob {
  files: File[]
}
export type HashMsg =
  | { type: 'one'; index: number; hash: string | null; width: number; height: number }
  | { type: 'done' }

self.onmessage = async (e: MessageEvent<HashJob>) => {
  const { files } = e.data
  for (let i = 0; i < files.length; i++) {
    try {
      const r = await hashImage(files[i])
      self.postMessage({ type: 'one', index: i, ...r } satisfies HashMsg)
    } catch {
      self.postMessage({ type: 'one', index: i, hash: null, width: 0, height: 0 } satisfies HashMsg)
    }
  }
  self.postMessage({ type: 'done' } satisfies HashMsg)
}
