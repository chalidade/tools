// Records whatever a Web Audio node is playing into stereo float samples, so
// the instruments, the DJ mixer and the loopers can save their output as a
// file. A ScriptProcessor is used on purpose: it needs no extra module file
// (an AudioWorklet does), works in every browser this site supports, and the
// tap only copies blocks, so its main-thread timing does not matter.

import { mp3Blob, wavBlob } from '@/tools/vocal-remover/encode'

export type AudioFormat = 'wav' | 'mp3'

export function joinChunks(chunks: Float32Array[]) {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0))
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}

export class Tap {
  readonly ctx: BaseAudioContext
  private node: ScriptProcessorNode
  private sink: GainNode
  private left: Float32Array[] = []
  private right: Float32Array[] = []
  private on = false
  private frames = 0

  constructor(ctx: AudioContext, source: AudioNode) {
    this.ctx = ctx
    this.node = ctx.createScriptProcessor(4096, 2, 2)
    // Explicit stereo: a mono source is copied to both sides.
    this.node.channelCountMode = 'explicit'
    this.node.channelCount = 2
    source.connect(this.node)
    // A ScriptProcessor only runs while it is connected to the destination.
    this.sink = ctx.createGain()
    this.sink.gain.value = 0
    this.node.connect(this.sink).connect(ctx.destination)
    this.node.onaudioprocess = (e) => {
      if (!this.on) return
      this.left.push(e.inputBuffer.getChannelData(0).slice())
      this.right.push(e.inputBuffer.getChannelData(1).slice())
      this.frames += e.inputBuffer.length
    }
  }

  get recording() {
    return this.on
  }

  get seconds() {
    return this.frames / this.ctx.sampleRate
  }

  start() {
    this.left = []
    this.right = []
    this.frames = 0
    this.on = true
  }

  stop(): [Float32Array, Float32Array] {
    this.on = false
    const out: [Float32Array, Float32Array] = [joinChunks(this.left), joinChunks(this.right)]
    this.left = []
    this.right = []
    return out
  }

  dispose() {
    this.on = false
    this.node.onaudioprocess = null
    this.node.disconnect()
    this.sink.disconnect()
  }
}

/** Planar stereo to a downloadable file. */
export async function encodeStereo(planes: [Float32Array, Float32Array], rate: number, format: AudioFormat): Promise<Blob> {
  const wav = wavBlob(planes, rate)
  return format === 'mp3' ? mp3Blob(wav, rate) : wav
}

/** A long, smooth reverb tail made from decaying noise (no impulse files to ship). */
export function reverbImpulse(ctx: BaseAudioContext, seconds = 2.2, decay = 3) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay
  }
  return buf
}
