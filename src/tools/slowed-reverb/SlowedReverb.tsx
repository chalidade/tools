import { useEffect, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { clock, PlayerBar, useTransport } from '@/components/tool/PlayerBar'
import { Segmented } from '@/components/tool/Segmented'
import { Slider } from '@/components/tool/Slider'
import { SongPicker, SongShell, useSong, type OpenSong } from '@/components/tool/SongPanel'
import { encodeStereo, type AudioFormat } from '@/lib/audio-tap'
import { downloadBlob } from '@/lib/download'
import { locale, useLang, useT } from '@/lib/i18n'
import { NoEncoderError } from '@/lib/media'
import { useRoute } from '@/lib/route'
import { cn } from '@/lib/utils'
import { FxPlayer, PRESETS, renderFx, semitones, type Fx } from './fx'

const START: Record<string, string> = { nightcore: 'nightcore', '8d-audio': '8d' }

export default function SlowedReverb() {
  const t = useT()
  const lang = useLang()
  const route = useRoute()
  const songs = useSong()
  const { song, error, setError } = songs
  const [preset, setPreset] = useState(START[route.slug] ?? 'slowed')
  const [fx, setFx] = useState<Fx>(() => PRESETS.find((p) => p.id === preset)!.fx)
  const [format, setFormat] = useState<AudioFormat>('mp3')
  const [saving, setSaving] = useState(false)

  const change = (part: Partial<Fx>) => {
    setPreset('')
    setFx((f) => ({ ...f, ...part }))
  }

  async function save() {
    if (!song) return
    setError('')
    setSaving(true)
    try {
      const planes = await renderFx(song.buffer, fx)
      const tag = preset || 'fx'
      downloadBlob(await encodeStereo(planes, song.buffer.sampleRate, format), `${song.name}-${tag}.${format}`)
    } catch (e) {
      setError(
        e instanceof NoEncoderError
          ? t('Browser ini tidak bisa membuat MP3. Pilih WAV.', "This browser can't make MP3. Pick WAV.")
          : t('Gagal menyimpan. Coba lagu yang lebih pendek.', "Couldn't save. Try a shorter song."),
      )
    } finally {
      setSaving(false)
    }
  }

  const shift = semitones(fx.speed)
  const pct = (v: number) => `${Math.round(v * 100)}%`
  const one = (v: number) => v.toLocaleString(locale(), { maximumFractionDigits: 1 })

  return (
    <SongShell
      side={
        <>
          <SongPicker {...songs} disabled={saving} />
          <Segmented
            label={t('Format unduhan', 'Download format')}
            value={format}
            options={[
              { value: 'mp3', label: 'MP3' },
              { value: 'wav', label: 'WAV' },
            ]}
            onChange={setFormat}
          />
          <div className="space-y-3 lg:mt-auto">
            <Button className="h-12 w-full rounded-[0.875rem] bg-gradient-brand text-[15px] font-semibold text-brand-ink" disabled={!song || saving} onClick={() => void save()}>
              {saving ? <Loader2 className="animate-spin" /> : <Download />}
              {saving ? t('Menyimpan…', 'Saving…') : t('Unduh hasil', 'Download result')}
            </Button>
            {song && (
              <p className="text-xs text-muted-foreground">
                {t('Panjang hasil', 'Result length')}: {clock(song.buffer.duration / fx.speed)}
              </p>
            )}
          </div>
        </>
      }
    >
      {song && <Deck key={song.id} song={song} fx={fx} />}
      <div role="group" aria-label={t('Preset', 'Presets')} className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={preset === p.id}
            onClick={() => {
              setPreset(p.id)
              setFx(p.fx)
            }}
            className={cn(
              'h-9 rounded-full border px-3.5 text-sm transition-colors',
              preset === p.id ? 'border-transparent bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {p.name[lang === 'en' ? 1 : 0]}
          </button>
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-5 rounded-2xl border bg-background p-4 sm:grid-cols-2">
        <Slider
          label={t('Kecepatan (nada ikut berubah)', 'Speed (pitch follows)')}
          text={`${pct(fx.speed)} · ${shift > 0.05 ? '+' : ''}${one(Math.abs(shift) < 0.05 ? 0 : shift)} st`}
          min={0.5}
          max={1.5}
          step={0.01}
          value={fx.speed}
          onChange={(speed) => change({ speed })}
        />
        <Slider label="Bass" text={`${fx.bass > 0 ? '+' : ''}${fx.bass} dB`} min={-6} max={12} step={1} value={fx.bass} onChange={(bass) => change({ bass })} />
        <Slider label="Reverb" text={pct(fx.reverb)} min={0} max={1} step={0.01} value={fx.reverb} onChange={(reverb) => change({ reverb })} />
        <Slider
          label={t('Ukuran ruang', 'Room size')}
          text={`${one(fx.room)} ${t('dtk', 's')}`}
          min={0.5}
          max={6}
          step={0.5}
          value={fx.room}
          onChange={(room) => change({ room })}
        />
        <Slider
          label={t('Putaran 8D', '8D rotation')}
          text={fx.orbit ? `${fx.orbit} ${t('dtk per putaran', 's per turn')}` : t('Mati', 'Off')}
          min={0}
          max={20}
          step={1}
          value={fx.orbit}
          onChange={(orbit) => change({ orbit: orbit && Math.max(3, orbit) })}
        />
        {fx.orbit > 0 && <p className="self-end text-xs text-muted-foreground">{t('Efek 8D hanya terasa lewat headphone.', 'The 8D effect only works on headphones.')}</p>}
      </div>
      {error && <ErrorNote message={error} />}
    </SongShell>
  )
}

function Deck({ song, fx }: { song: OpenSong; fx: Fx }) {
  const [player] = useState(() => new FxPlayer(song.buffer, fx))
  const { playing, time, toggle, seek } = useTransport(player)
  useEffect(() => player.set(fx), [player, fx])
  return <PlayerBar title={song.file.name} playing={playing} time={time} duration={player.duration} onToggle={toggle} onSeek={seek} />
}
