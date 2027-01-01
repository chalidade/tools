// Runs Basic Pitch off the main thread and keeps its activations, so moving
// the sensitivity sliders finds the notes again without listening again.

import { findNotes, listen, WINDOW, type Activations, type Found, type Settings } from './notes'

export type Request = { type: 'listen'; audio: Float32Array; settings: Settings } | { type: 'notes'; settings: Settings }
export type Reply = { type: 'progress'; p: number } | { type: 'notes'; notes: Found[] } | { type: 'error'; message: string }

const post = (r: Reply) => self.postMessage(r)

async function load() {
  const [ort, wasm, model] = await Promise.all([
    import('onnxruntime-web/wasm'),
    import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url'),
    import('./basic-pitch.onnx?url'),
  ])
  // The bundled wasm, never a CDN.
  ort.env.wasm.wasmPaths = { wasm: wasm.default }
  ort.env.wasm.numThreads = 1
  ort.env.logLevel = 'error'
  const res = await fetch(model.default)
  if (!res.ok) throw new Error(`model: ${res.status}`)
  const session = await ort.InferenceSession.create(new Uint8Array(await res.arrayBuffer()))
  return { session, Tensor: ort.Tensor }
}

let engine: ReturnType<typeof load> | null = null
let heard: Activations | null = null

self.onmessage = async (e: MessageEvent<Request>) => {
  const msg = e.data
  try {
    if (msg.type === 'listen') {
      const { session, Tensor } = await (engine ??= load())
      heard = await listen(
        msg.audio,
        async (audio) => {
          const out = await session.run({ 'serving_default_input_2:0': new Tensor('float32', audio, [1, WINDOW, 1]) })
          return { note: out['StatefulPartitionedCall:1'].data as Float32Array, onset: out['StatefulPartitionedCall:2'].data as Float32Array }
        },
        (p) => post({ type: 'progress', p }),
      )
    }
    if (heard) post({ type: 'notes', notes: findNotes(heard, msg.settings) })
  } catch (err) {
    engine = null
    post({ type: 'error', message: String((err as Error)?.message ?? err) })
  }
}
