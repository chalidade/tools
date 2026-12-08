import { useCallback, useEffect, useRef, useState } from 'react'
import { Headphones, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { FREQS, MAX_DB, START_DB, STEP_DB, chartY, dbToGain, earGaps, freqLabel, levels, panOf, type Ear, type Result } from './tone'

type Step = 'intro' | 'volume' | 'check' | 'test' | 'result'

interface Engine {
  ctx: AudioContext
  osc: OscillatorNode
  gain: GainNode
  pan: StereoPannerNode
}

function startEngine(hz: number, pan: number): Engine {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new AC()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const pn = ctx.createStereoPanner()
  osc.type = 'sine'
  osc.frequency.value = hz
  gain.gain.value = 0
  pn.pan.value = pan
  osc.connect(gain).connect(pn).connect(ctx.destination)
  osc.start()
  return { ctx, osc, gain, pan: pn }
}
function applyLevel(e: Engine, db: number | null) {
  const g = e.gain.gain
  const now = e.ctx.currentTime
  g.cancelScheduledValues(now)
  g.setTargetAtTime(db === null ? 0 : dbToGain(db), now, 0.02)
}
function stopEngine(e: Engine | null) {
  if (!e) return
  try {
    e.gain.gain.cancelScheduledValues(e.ctx.currentTime)
    e.gain.gain.setValueAtTime(0, e.ctx.currentTime)
    e.osc.stop()
  } catch {
    /* already stopped */
  }
  void e.ctx.close().catch(() => {})
}

const W = 520
const H = 260
const PAD = { l: 44, r: 12, t: 14, b: 30 }

function Chart({ result }: { result: Result }) {
  const t = useT()
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / (FREQS.length - 1)
  const y = (v: number) => PAD.t + v * (H - PAD.t - PAD.b)
  const line = (ear: Ear) =>
    FREQS.map((hz, i) => ({ i, v: chartY(result[ear][hz]) }))
      .filter((p): p is { i: number; v: number } => p.v !== null)
  const path = (ear: Ear) => line(ear).map((p, k) => `${k ? 'L' : 'M'}${x(p.i)},${y(p.v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xl" role="img" aria-label={t('Grafik ambang dengar per frekuensi', 'Hearing threshold by frequency')}>
      {[0, 0.25, 0.5, 0.75, 1].map((g) => (
        <line key={g} x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} stroke="currentColor" strokeOpacity={0.12} />
      ))}
      {FREQS.map((hz, i) => (
        <g key={hz}>
          <line x1={x(i)} x2={x(i)} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" strokeOpacity={0.08} />
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity={0.7}>
            {freqLabel(hz)}
          </text>
        </g>
      ))}
      <text x={PAD.l - 6} y={y(0) + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity={0.7}>
        {t('pelan', 'soft')}
      </text>
      <text x={PAD.l - 6} y={y(1) + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity={0.7}>
        {t('keras', 'loud')}
      </text>
      <path d={path('left')} fill="none" stroke="#3b82f6" strokeWidth={2.5} />
      <path d={path('right')} fill="none" stroke="#ef4444" strokeWidth={2.5} strokeDasharray="6 4" />
      {(['left', 'right'] as Ear[]).flatMap((ear) =>
        line(ear).map((p) => (
          <circle key={ear + p.i} cx={x(p.i)} cy={y(p.v)} r={4} fill={ear === 'left' ? '#3b82f6' : '#ef4444'} />
        )),
      )}
    </svg>
  )
}

export default function TesPendengaran() {
  const t = useT()
  const [step, setStep] = useState<Step>('intro')
  const [result, setResult] = useState<Result>({ left: {}, right: {} })
  const [ear, setEar] = useState<Ear>('left')
  const [fi, setFi] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [level, setLevel] = useState(START_DB - STEP_DB)
  const engine = useRef<Engine | null>(null)
  const timer = useRef<number>(0)

  const stop = useCallback(() => {
    window.clearInterval(timer.current)
    window.clearTimeout(timer.current)
    stopEngine(engine.current)
    engine.current = null
    setPlaying(false)
  }, [])
  useEffect(() => stop, [stop])
  useEffect(() => {
    const hide = () => document.hidden && stop()
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [stop])

  // A steady 1 kHz tone to set the device volume once, then leave it alone.
  const refTone = (pan: number) => {
    stop()
    const e = startEngine(1000, pan)
    engine.current = e
    applyLevel(e, -30)
    setPlaying(true)
    timer.current = window.setTimeout(stop, 2500)
  }

  const ladder = levels()
  const play = (e: Ear, i: number) => {
    stop()
    const eng = startEngine(FREQS[i], panOf(e))
    engine.current = eng
    setPlaying(true)
    let k = 0
    setLevel(START_DB - STEP_DB)
    void eng.ctx.resume()
    // Brief silence first so a listener who is ready cannot tap by reflex.
    timer.current = window.setTimeout(() => {
      applyLevel(eng, ladder[0])
      setLevel(ladder[0])
      timer.current = window.setInterval(() => {
        k++
        if (k >= ladder.length) {
          window.clearInterval(timer.current)
          record(e, i, null)
        } else {
          applyLevel(eng, ladder[k])
          setLevel(ladder[k])
        }
      }, 650)
    }, 900)
  }

  const record = (e: Ear, i: number, db: number | null) => {
    stop()
    setResult((r) => ({ ...r, [e]: { ...r[e], [FREQS[i]]: db } }))
    const nextI = i + 1
    if (nextI < FREQS.length) {
      setFi(nextI)
      timer.current = window.setTimeout(() => play(e, nextI), 700)
    } else if (e === 'left') {
      setEar('right')
      setFi(0)
      setStep('check')
    } else setStep('result')
  }

  const heard = () => {
    if (!playing || level < START_DB) return
    record(ear, fi, level)
  }
  useEffect(() => {
    if (step !== 'test') return
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'Space') {
        ev.preventDefault()
        heard()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const restart = () => {
    stop()
    setResult({ left: {}, right: {} })
    setEar('left')
    setFi(0)
    setStep('intro')
  }
  const begin = (e: Ear) => {
    setEar(e)
    setFi(0)
    setStep('test')
    play(e, 0)
  }

  const earName = (e: Ear) => (e === 'left' ? t('telinga kiri', 'left ear') : t('telinga kanan', 'right ear'))
  const warn = (
    <p className="max-w-xl rounded-xl border bg-muted/40 p-3 text-xs text-muted-foreground">
      {t(
        'Ini bukan audiometri dan bukan alat diagnosis. Volume perangkat dan jenis headset sangat memengaruhi hasil, jadi grafik hanya perkiraan kasar. Bila kamu merasa pendengaranmu turun, ada telinga berdenging, atau sakit, periksakan ke dokter THT.',
        'This is not an audiogram and not a diagnosis. Device volume and the headset change the result a lot, so the chart is only a rough guide. If you feel your hearing dropped, hear ringing, or have pain, see an ENT doctor.',
      )}
    </p>
  )

  if (step === 'intro')
    return (
      <div className="max-w-xl space-y-4">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>{t('Pakai headset atau earphone di ruang sepi. Speaker laptop atau HP tidak bisa memisahkan kiri dan kanan dengan baik.', 'Use headphones or earphones in a quiet room. Phone or laptop speakers cannot separate left and right well.')}</li>
          <li>{t('Turunkan volume perangkat ke paling kecil dulu. Nada selalu mulai dari sangat pelan dan naik pelan-pelan; tidak pernah melebihi batas aman tool ini.', 'Turn the device volume to its lowest first. Each tone starts very quiet and climbs slowly; it never goes above this tool’s safe cap.')}</li>
          <li>{t('Ketuk "Terdengar" (atau tekan Spasi) begitu kamu mulai mendengar nadanya. Ada 8 frekuensi, 125 Hz sampai 16 kHz, per telinga.', 'Tap "I hear it" (or press Space) the moment you start to hear the tone. There are 8 frequencies, 125 Hz to 16 kHz, per ear.')}</li>
        </ul>
        {warn}
        <Button onClick={() => setStep('volume')}>
          <Headphones /> {t('Saya paham, lanjut', 'I understand, continue')}
        </Button>
      </div>
    )

  if (step === 'volume')
    return (
      <div className="max-w-xl space-y-4">
        <p className="text-sm">{t('Atur volume: putar nada 1 kHz di bawah, naikkan volume perangkat sedikit demi sedikit sampai terdengar jelas tetapi nyaman. Setelah itu jangan ubah volume lagi.', 'Set the volume: play the 1 kHz tone below and raise the device volume bit by bit until it is clearly audible but comfortable. Do not change the volume afterwards.')}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => refTone(0)}>{t('Putar nada 1 kHz', 'Play 1 kHz tone')}</Button>
          <Button
            onClick={() => {
              stop()
              setStep('check')
            }}
          >
            {t('Volume sudah pas', 'Volume is set')}
          </Button>
        </div>
      </div>
    )

  if (step === 'check')
    return (
      <div className="max-w-xl space-y-4">
        {ear === 'left' ? (
          <>
            <p className="text-sm">{t('Cek headset dulu: nada pendek akan terdengar di satu sisi. Bila sisinya terbalik atau terdengar di kedua sisi, benahi pemasangan headset.', 'Check the headset first: a short tone plays on one side. If it is swapped or on both sides, fix how you wear it.')}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => refTone(-1)}>{t('Putar di kiri', 'Play left')}</Button>
              <Button variant="outline" onClick={() => refTone(1)}>{t('Putar di kanan', 'Play right')}</Button>
            </div>
          </>
        ) : (
          <p className="text-sm">{t('Telinga kiri selesai. Sekarang telinga kanan.', 'Left ear done. Now the right ear.')}</p>
        )}
        <Button
          onClick={() => {
            stop()
            begin(ear)
          }}
        >
          {t(`Mulai tes ${earName(ear)}`, `Start ${earName(ear)} test`)}
        </Button>
      </div>
    )

  if (step === 'test')
    return (
      <div className="max-w-xl space-y-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {earName(ear)} · {freqLabel(FREQS[fi])} Hz · {fi + 1}/{FREQS.length}
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full bg-primary transition-all" style={{ width: `${(Math.max(0, level - START_DB) / (MAX_DB + STEP_DB - START_DB)) * 100}%` }} />
        </div>
        <button
          type="button"
          onClick={heard}
          disabled={!playing}
          className="flex h-40 w-full touch-manipulation items-center justify-center rounded-2xl bg-primary text-xl font-semibold text-primary-foreground disabled:opacity-50"
        >
          {t('Terdengar', 'I hear it')}
        </button>
        <Button variant="outline" onClick={restart}>
          <Square /> {t('Berhenti', 'Stop')}
        </Button>
      </div>
    )

  const gaps = earGaps(result)
  const notHeard = (['left', 'right'] as Ear[]).flatMap((e) => FREQS.filter((hz) => result[e][hz] === null).map((hz) => ({ e, hz })))
  return (
    <div className="space-y-4">
      <Chart result={result} />
      <div className="flex gap-4 text-xs">
        <span className="flex items-center gap-1"><i className="inline-block h-0.5 w-5 bg-[#3b82f6]" /> {t('Kiri', 'Left')}</span>
        <span className="flex items-center gap-1"><i className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#ef4444]" /> {t('Kanan', 'Right')}</span>
        <span className="text-muted-foreground">{t('Makin ke atas = nada makin pelan sudah terdengar', 'Higher = heard at a softer level')}</span>
      </div>
      <ul className="max-w-xl list-disc space-y-1 pl-5 text-sm">
        {gaps.length === 0 && <li>{t('Kiri dan kanan relatif seimbang di semua frekuensi.', 'Left and right are roughly balanced at every frequency.')}</li>}
        {gaps.map((g) => (
          <li key={g.hz}>
            {t(`${freqLabel(g.hz)} Hz: telinga ${g.weaker === 'left' ? 'kiri' : 'kanan'} butuh nada lebih keras`, `${freqLabel(g.hz)} Hz: the ${g.weaker} ear needed a louder tone`)}
          </li>
        ))}
        {notHeard.length > 0 && (
          <li>
            {t('Tidak terdengar sampai batas aman: ', 'Not heard before the safe cap: ')}
            {notHeard.map((n) => `${freqLabel(n.hz)} ${n.e === 'left' ? t('kiri', 'L') : t('kanan', 'R')}`).join(', ')}
            {t('. Nada 16 kHz memang sulit didengar orang dewasa dan sering terpotong headset.', '. 16 kHz is hard for adults to hear and many headsets cut it off.')}
          </li>
        )}
      </ul>
      {warn}
      <Button onClick={restart}>
        <RotateCcw /> {t('Ulangi tes', 'Test again')}
      </Button>
    </div>
  )
}
