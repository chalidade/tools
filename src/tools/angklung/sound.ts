import { midiToFreq } from '@/lib/music'
import { masterChain, strike, type Partial } from '@/lib/modal'

/*
 * An angklung is two or three bamboo tubes tuned in octaves, hanging loose in
 * a frame; shaking it knocks each tube against the frame many times a second.
 * One knock = the tube's air column and bamboo wall ringing briefly: the
 * fundamental, the octave tube on top, a weak twelfth, and a woody click.
 * A held note repeats the knock about 9 times a second with a little
 * irregularity, which is the angklung's rolling sound.
 */
const TUBE: Partial[] = [
  { ratio: 1, amp: 0.7, decay: 0.32 },
  { ratio: 2, amp: 0.45, decay: 0.26, beat: 0.7 },
  { ratio: 3, amp: 0.12, decay: 0.12 },
  { ratio: 4.2, amp: 0.05, decay: 0.06 },
]

export class AngklungSynth {
  readonly ctx: AudioContext
  readonly master: GainNode
  private held = new Map<number, number>()

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' })
    this.master = masterChain(this.ctx, 0.8).master
  }

  set volume(v: number) {
    this.master.gain.value = v
  }

  resume() {
    void this.ctx.resume()
  }

  knock(midi: number, velocity = 0.7, when = 0) {
    strike(this.ctx, this.master, midiToFreq(midi), TUBE, when, { velocity, attack: 0.004, noise: 0.35, noiseFreq: 1400 + Math.random() * 600 })
  }

  /** Starts the shake; it keeps rolling until `stop`. */
  start(midi: number) {
    if (this.held.has(midi)) return
    let next = this.ctx.currentTime
    let i = 0
    const tick = () => {
      while (next < this.ctx.currentTime + 0.12) {
        // Alternate strong and weak knocks (the frame hits on both swings).
        this.knock(midi, (i % 2 ? 0.45 : 0.7) * (0.85 + Math.random() * 0.3), next)
        next += 0.105 + (Math.random() - 0.5) * 0.02
        i++
      }
    }
    tick()
    this.held.set(midi, window.setInterval(tick, 30))
  }

  stop(midi: number) {
    const id = this.held.get(midi)
    if (id !== undefined) clearInterval(id)
    this.held.delete(midi)
  }

  stopAll() {
    for (const m of this.held.keys()) this.stop(m)
  }

  close() {
    this.stopAll()
    void this.ctx.close().catch(() => {})
  }
}
