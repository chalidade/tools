import { useEffect, useRef, useState } from 'react'
import { Flashlight, FlashlightOff, Lamp, Sun, X, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWakeLock } from '@/lib/alarm'
import { openTorch, type Torch } from '@/lib/torch'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** Colour temperature (1000–12000 K) to RGB, after Tanner Helland's fit. */
export function kelvinRgb(k: number): [number, number, number] {
  const t = k / 100
  const c = (v: number) => Math.round(Math.max(0, Math.min(255, v)))
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592)
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492)
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307
  return [c(r), c(g), c(b)]
}

type Screen = null | 'light' | 'strobe' | 'read'
const COLORS = ['#ffffff', '#ff3b30', '#34c759', '#0a84ff', '#ffcc00', '#ff2d55']

export default function Senter() {
  const t = useT()
  const torch = useRef<Torch | null>(null)
  const [torchOn, setTorchOn] = useState(false)
  const [torchMsg, setTorchMsg] = useState('')
  const [screen, setScreen] = useState<Screen>(null)
  const [kelvin, setKelvin] = useState(5500)
  const [bright, setBright] = useState(100)
  const [color, setColor] = useState<string | null>(null)
  const [hz, setHz] = useState(4)
  const [okStrobe, setOkStrobe] = useState(false)
  const [phase, setPhase] = useState(true)
  useWakeLock(torchOn || !!screen)

  useEffect(() => () => torch.current?.stop(), [])

  async function toggleTorch() {
    if (torchOn) {
      torch.current?.stop()
      torch.current = null
      setTorchOn(false)
      return
    }
    setTorchMsg('')
    torch.current = await openTorch()
    if (!torch.current) {
      setTorchMsg(
        t(
          'Senter HP tidak bisa dikendalikan di browser ini (umumnya hanya Chrome di Android). Pakai Lampu Layar di bawah sebagai gantinya.',
          "This browser can't control the phone's flashlight (usually only Chrome on Android can). Use the Screen Light below instead.",
        ),
      )
      return
    }
    await torch.current.set(true)
    setTorchOn(true)
  }

  // Strobe: flip on a fixed period while open.
  useEffect(() => {
    if (screen !== 'strobe') return
    const id = window.setInterval(() => setPhase((p) => !p), 1000 / hz / 2)
    return () => clearInterval(id)
  }, [screen, hz])

  useEffect(() => {
    if (!screen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setScreen(null)
    window.addEventListener('keydown', onKey)
    document.documentElement.requestFullscreen?.().catch(() => {})
    return () => {
      window.removeEventListener('keydown', onKey)
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    }
  }, [screen])

  const [r, g, b] = kelvinRgb(kelvin)
  const lightColor = color ?? `rgb(${r},${g},${b})`
  const fill = screen === 'read' ? 'rgb(255,147,41)' : screen === 'strobe' ? (phase ? color ?? '#ffffff' : '#000000') : lightColor
  const dim = screen === 'read' ? 0.75 : screen === 'light' ? 1 - bright / 100 : 0

  return (
    <div className="space-y-5">
      {screen && (
        <button className="fixed inset-0 z-[130] cursor-none" style={{ background: fill }} onClick={() => setScreen(null)} aria-label={t('Matikan', 'Turn off')}>
          <span className="absolute inset-0 bg-black" style={{ opacity: dim }} />
          <span className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-10 place-items-center rounded-full bg-black/40 text-white">
            <X />
          </span>
        </button>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3 rounded-2xl border bg-card p-5 text-center">
          <button
            onClick={() => void toggleTorch()}
            className={cn('mx-auto grid size-36 place-items-center rounded-full border-4 transition-colors', torchOn ? 'border-brand-2 bg-brand-fill text-brand-ink shadow-[0_0_60px_rgba(200,240,74,0.5)]' : 'bg-muted text-muted-foreground')}
            aria-pressed={torchOn}
            aria-label={t('Senter HP', 'Phone flashlight')}
          >
            {torchOn ? <Flashlight className="size-14" /> : <FlashlightOff className="size-14" />}
          </button>
          <p className="font-medium">{t('Senter HP', 'Phone flashlight')}</p>
          {torchMsg && <p className="text-xs text-muted-foreground">{torchMsg}</p>}
        </section>

        <section className="space-y-3 rounded-2xl border bg-card p-5">
          <p className="font-medium">{t('Lampu layar & ring light', 'Screen light & ring light')}</p>
          <div className="h-16 rounded-xl border" style={{ background: lightColor, filter: `brightness(${0.3 + bright / 143})` }} />
          <label className="block space-y-1 text-xs text-muted-foreground">
            {t('Suhu warna', 'Colour temperature')}: {color ? '—' : `${kelvin} K`}
            <input type="range" min={2000} max={9000} step={100} value={kelvin} onChange={(e) => { setKelvin(+e.target.value); setColor(null) }} className="w-full" />
          </label>
          <label className="block space-y-1 text-xs text-muted-foreground">
            {t('Kecerahan', 'Brightness')}: {bright}%
            <input type="range" min={5} max={100} value={bright} onChange={(e) => setBright(+e.target.value)} className="w-full" />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} aria-label={c} className={cn('size-7 rounded-full border-2', color === c ? 'border-brand-2' : 'border-border')} style={{ background: c }} />
            ))}
          </div>
          <Button className="w-full" onClick={() => setScreen('light')}>
            <Sun /> {t('Nyalakan layar penuh', 'Light up full screen')}
          </Button>
          <p className="text-xs text-muted-foreground">{t('Naikkan kecerahan HP ke maksimum. Ketuk layar untuk mematikan.', 'Turn your screen brightness all the way up. Tap the screen to turn it off.')}</p>
        </section>

        <section className="space-y-3 rounded-2xl border bg-card p-5">
          <p className="font-medium">{t('Lampu baca redup', 'Dim reading light')}</p>
          <p className="text-sm text-muted-foreground">{t('Cahaya jingga redup yang tidak menyilaukan, untuk membaca atau mencari barang di kamar gelap.', 'A dim orange glow that does not dazzle, for reading or finding things in a dark room.')}</p>
          <Button variant="outline" className="w-full" onClick={() => setScreen('read')}>
            <Lamp /> {t('Nyalakan', 'Turn on')}
          </Button>
        </section>

        <section className="space-y-3 rounded-2xl border bg-card p-5">
          <p className="font-medium">{t('Strobo', 'Strobe')}</p>
          <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-xs">
            {t(
              'Peringatan: cahaya berkedip bisa memicu kejang pada orang dengan epilepsi fotosensitif. Jangan dipakai di dekat mereka atau diarahkan ke wajah.',
              'Warning: flashing light can trigger seizures in people with photosensitive epilepsy. Do not use it near them or aim it at faces.',
            )}
          </p>
          <label className="block space-y-1 text-xs text-muted-foreground">
            {t('Kecepatan', 'Speed')}: {hz} {t('kedip/detik', 'flashes/s')}
            <input type="range" min={1} max={10} value={hz} onChange={(e) => setHz(+e.target.value)} className="w-full" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={okStrobe} onChange={(e) => setOkStrobe(e.target.checked)} />
            {t('Saya mengerti risikonya', 'I understand the risk')}
          </label>
          <Button variant="outline" className="w-full" disabled={!okStrobe} onClick={() => setScreen('strobe')}>
            <Zap /> {t('Mulai strobo', 'Start strobe')}
          </Button>
        </section>
      </div>
    </div>
  )
}
