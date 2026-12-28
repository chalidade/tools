import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { playTone, unlockAudio, useWakeLock } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Classroom noise light: the microphone's loudness (RMS in dBFS, mapped to
// 0–100 over −60…0 dB and smoothed) turns a big light green, yellow or red
// against two adjustable limits; full screen for the projector, an optional
// chime after the light has stayed red, and the share of time in each zone.
// The sound is only measured in this browser, never recorded or sent.

type Zone = 'green' | 'yellow' | 'red'
interface S { yellow: number; red: number; chime: boolean; style: 'light' | 'face' }
const COLORS: Record<Zone, string> = { green: '#22c55e', yellow: '#facc15', red: '#ef4444' }

export default function Lampu() {
  const t = useT()
  const [s, setS] = useSaved<S>('lampu-kebisingan-kelas', () => ({ yellow: 45, red: 65, chime: true, style: 'light' }))
  const [on, setOn] = useState(false)
  const [level, setLevel] = useState(0)
  const [err, setErr] = useState('')
  const [time, setTime] = useState<Record<Zone, number>>({ green: 0, yellow: 0, red: 0 })
  const stage = useStage()
  const stop = useRef<() => void>(() => {})
  const limits = useRef(s)
  limits.current = s
  useWakeLock(on)

  const start = async () => {
    setErr('')
    unlockAudio()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      const ctx = new AudioContext()
      const an = ctx.createAnalyser()
      an.fftSize = 2048
      ctx.createMediaStreamSource(stream).connect(an)
      const buf = new Float32Array(an.fftSize)
      let smooth = 0, raf = 0, last = performance.now(), redSince = 0, lastChime = 0
      const tick = () => {
        an.getFloatTimeDomainData(buf)
        let sum = 0
        for (const v of buf) sum += v * v
        const db = 20 * Math.log10(Math.sqrt(sum / buf.length) + 1e-9)
        const lv = Math.max(0, Math.min(100, ((db + 60) / 60) * 100))
        smooth = lv > smooth ? smooth * 0.7 + lv * 0.3 : smooth * 0.95 + lv * 0.05
        const now = performance.now(), dt = now - last
        last = now
        const L = limits.current
        const z: Zone = smooth >= L.red ? 'red' : smooth >= L.yellow ? 'yellow' : 'green'
        setLevel(smooth)
        setTime((p) => ({ ...p, [z]: p[z] + dt }))
        if (z === 'red') {
          if (!redSince) redSince = now
          if (L.chime && now - redSince > 1500 && now - lastChime > 6000) { playTone('bell', 0.4); lastChime = now }
        } else redSince = 0
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      stop.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((x) => x.stop()); void ctx.close() }
      setOn(true)
    } catch {
      setErr(t('Mikrofon tidak bisa dibuka. Izinkan akses mikrofon untuk situs ini lalu coba lagi.', 'The microphone could not be opened. Allow microphone access for this site and try again.'))
    }
  }
  const end = () => { stop.current(); setOn(false); setLevel(0) }
  useEffect(() => () => stop.current(), [])

  const zone: Zone = level >= s.red ? 'red' : level >= s.yellow ? 'yellow' : 'green'
  const total = time.green + time.yellow + time.red || 1
  const label: Record<Zone, [string, string]> = { green: ['Tenang 👍', 'Quiet 👍'], yellow: ['Mulai ramai', 'Getting loud'], red: ['Terlalu ramai!', 'Too loud!'] }
  const face: Record<Zone, string> = { green: '😊', yellow: '😐', red: '😣' }
  const big = stage.full

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={t('Lampu kebisingan', 'Noise light')} className="rounded-xl border">
        <div className={`flex flex-col items-center justify-center gap-4 bg-neutral-950 p-6 text-white ${big ? 'flex-1' : 'rounded-xl'}`}>
          {s.style === 'light' ? (
            <div className="flex flex-col gap-3 rounded-[2rem] bg-neutral-800 p-4">
              {(['red', 'yellow', 'green'] as Zone[]).map((z) => (
                <div key={z} className="rounded-full transition-all duration-200" style={{ width: big ? 'min(22vh,30vw)' : 110, height: big ? 'min(22vh,30vw)' : 110, background: COLORS[z], opacity: on && zone === z ? 1 : 0.15, boxShadow: on && zone === z ? `0 0 60px ${COLORS[z]}` : 'none' }} />
              ))}
            </div>
          ) : (
            <div className="grid place-items-center rounded-full transition-colors duration-200" style={{ width: big ? 'min(60vh,70vw)' : 260, height: big ? 'min(60vh,70vw)' : 260, background: on ? COLORS[zone] : '#333' }}>
              <span style={{ fontSize: big ? 'min(30vh,35vw)' : 130 }}>{on ? face[zone] : '🎤'}</span>
            </div>
          )}
          <p className={`font-bold ${big ? 'text-[min(6vw,8vh)]' : 'text-2xl'}`} style={{ color: on ? COLORS[zone] : '#888' }}>{on ? t(...label[zone]) : t('Mikrofon mati', 'Microphone off')}</p>
          <div className="h-3 w-full max-w-md overflow-hidden rounded-full bg-neutral-800">
            <div className="relative h-full transition-[width] duration-100" style={{ width: `${level}%`, background: COLORS[zone] }} />
          </div>
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        {on ? <button type="button" onClick={end} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><MicOff className="size-4" />{t('Berhenti', 'Stop')}</button>
          : <button type="button" onClick={start} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Mic className="size-4" />{t('Mulai dengarkan', 'Start listening')}</button>}
        <StageButton onClick={stage.enter} />
        <button type="button" onClick={() => setTime({ green: 0, yellow: 0, red: 0 })} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm">{t('Nol-kan catatan waktu', 'Reset time log')}</button>
      </div>
      {err && <ErrorNote message={err} />}
      <Segmented label={t('Tampilan', 'Display')} value={s.style} options={[{ value: 'light', label: t('lampu lalu lintas', 'traffic light') }, { value: 'face', label: t('wajah', 'face') }]} onChange={(v) => setS({ ...s, style: v as S['style'] })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm"><span>{t(`Batas kuning: ${s.yellow}`, `Yellow from: ${s.yellow}`)}</span><input type="range" min={10} max={90} value={s.yellow} onChange={(e) => setS({ ...s, yellow: Math.min(+e.target.value, s.red - 5) })} className="w-full accent-yellow-400" /></label>
        <label className="space-y-1 text-sm"><span>{t(`Batas merah: ${s.red}`, `Red from: ${s.red}`)}</span><input type="range" min={15} max={98} value={s.red} onChange={(e) => setS({ ...s, red: Math.max(+e.target.value, s.yellow + 5) })} className="w-full accent-red-500" /></label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.chime} onChange={(e) => setS({ ...s, chime: e.target.checked })} />{t('Bunyikan lonceng bila merah lebih dari 1,5 detik', 'Chime when red for more than 1.5 seconds')}</label>
      <div className="flex h-6 overflow-hidden rounded-lg text-xs font-medium text-black">
        {(['green', 'yellow', 'red'] as Zone[]).map((z) => time[z] > 0 && <div key={z} className="grid place-items-center" style={{ width: `${(time[z] / total) * 100}%`, background: COLORS[z] }}>{Math.round((time[z] / total) * 100)}%</div>)}
      </div>
      <Note>{t(`Angka 0–100 adalah kerasnya suara relatif terhadap mikrofon (bukan desibel terkalibrasi), jadi atur batasnya sambil kelas bekerja normal. Hijau ${Math.round((time.green / total) * 100)}% dari waktu sejak mulai. Suara hanya diukur di browser ini, tidak direkam atau dikirim.`, `0–100 is loudness relative to the microphone (not calibrated decibels), so set the limits while the class works normally. Green ${Math.round((time.green / total) * 100)}% of the time so far. Sound is only measured in this browser, never recorded or sent.`)}</Note>
    </div>
  )
}
