import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { CopyButton } from '@/components/tool/CopyButton'
import { useT } from '@/lib/i18n'

// Mouse sensitivity between games: each game turns the camera by a fixed
// angle (its "yaw", in degrees) per mouse count at sensitivity 1, so the
// same turn per centimetre needs sens × yaw to stay equal. Also gives
// cm/360°, inches/360° and eDPI, and a new sens after a DPI change.

const GAMES: { id: string; name: string; yaw: number }[] = [
  { id: 'cs2', name: 'Counter-Strike 2 / CS:GO', yaw: 0.022 },
  { id: 'valorant', name: 'Valorant', yaw: 0.07 },
  { id: 'apex', name: 'Apex Legends', yaw: 0.022 },
  { id: 'ow2', name: 'Overwatch 2', yaw: 0.0066 },
  { id: 'cod', name: 'Call of Duty (MW 2019+, Warzone)', yaw: 0.0066 },
  { id: 'tf2', name: 'Team Fortress 2', yaw: 0.022 },
  { id: 'quake', name: 'Quake Champions / Quake Live', yaw: 0.022 },
  { id: 'custom', name: 'Lainnya (isi yaw sendiri)', yaw: 0.022 },
]

const cm360 = (dpi: number, sens: number, yaw: number) => (360 / (yaw * sens * dpi)) * 2.54

export default function Sens() {
  const t = useT()
  const [from, setFrom] = useState('cs2')
  const [to, setTo] = useState('valorant')
  const [sens, setSens] = useState('1,6')
  const [dpi, setDpi] = useState('800')
  const [newDpi, setNewDpi] = useState('1600')
  const [yawFrom, setYawFrom] = useState('0,022')
  const [yawTo, setYawTo] = useState('0,022')
  const yaw = (id: string, custom: string) => (id === 'custom' ? num(custom) : GAMES.find((g) => g.id === id)!.yaw)
  const yf = yaw(from, yawFrom)
  const yt = yaw(to, yawTo)
  const s = num(sens)
  const d = num(dpi)
  const out = yt > 0 ? (s * yf) / yt : 0
  const cm = s > 0 && d > 0 && yf > 0 ? cm360(d, s, yf) : 0
  const dpiSens = num(newDpi) > 0 ? out * (d / num(newDpi)) : 0
  const gameName = (id: string) => (id === 'custom' ? t('Lainnya', 'Other') : GAMES.find((g) => g.id === id)!.name)
  const sel = (label: string, v: string, set: (x: string) => void) => (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">{label}
      <select className={inputCls} value={v} onChange={(e) => set(e.target.value)}>{GAMES.map((g) => <option key={g.id} value={g.id}>{g.id === 'custom' ? t('Lainnya (isi yaw sendiri)', 'Other (enter the yaw)') : g.name}</option>)}</select>
    </label>
  )

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {sel(t('Dari game', 'From game'), from, setFrom)}
        {sel(t('Ke game', 'To game'), to, setTo)}
        {from === 'custom' && <Field label={t('Yaw game asal (°/count)', 'Source yaw (°/count)')} value={yawFrom} onChange={setYawFrom} />}
        {to === 'custom' && <Field label={t('Yaw game tujuan (°/count)', 'Target yaw (°/count)')} value={yawTo} onChange={setYawTo} />}
        <Field label={t('Sensitivitas di game asal', 'Sensitivity in source game')} value={sens} onChange={setSens} />
        <Field label="DPI mouse" value={dpi} onChange={setDpi} />
      </div>
      <Stats cols={4}>
        <Stat label={t(`Sens di ${gameName(to)}`, `Sens in ${gameName(to)}`)} value={out ? fmt(out, 3) : '–'} />
        <Stat label="cm / 360°" value={cm ? fmt(cm, 1) : '–'} sub={cm ? `${fmt(cm / 2.54, 1)} inch / 360°` : undefined} />
        <Stat label={t('eDPI asal', 'Source eDPI')} value={fmt(s * d, 0)} />
        <Stat label={t('eDPI tujuan', 'Target eDPI')} value={fmt(out * d, 0)} />
      </Stats>
      <CopyButton text={String(Math.round(out * 1000) / 1000)} label={t('Salin sens', 'Copy sens')} variant="outline" disabled={!out} />
      <div className="space-y-2 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Ganti DPI mouse, rasa tetap sama', 'Change mouse DPI, same feel')}</p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-32"><Field label={t('DPI baru', 'New DPI')} value={newDpi} onChange={setNewDpi} /></div>
          <p className="pb-2 text-sm">{t(`Sens ${gameName(to)} di ${fmt(num(newDpi), 0)} DPI:`, `${gameName(to)} sens at ${fmt(num(newDpi), 0)} DPI:`)} <b className="tabular-nums">{dpiSens ? fmt(dpiSens, 3) : '–'}</b></p>
        </div>
      </div>
      <div className="rounded-xl border p-3 text-sm">
        <p className="mb-2 font-medium">{t('Yaw tiap game', 'Yaw per game')}</p>
        <ul className="grid gap-1 sm:grid-cols-2">{GAMES.filter((g) => g.id !== 'custom').map((g) => <li key={g.id} className="flex justify-between gap-2"><span>{g.name}</span><span className="tabular-nums text-muted-foreground">{g.yaw}°</span></li>)}</ul>
      </div>
      <Note>{t('Konversi ini menyamakan putaran pinggul (hipfire) per cm. Sensitivitas saat membidik (ADS/scope), FOV dan akselerasi mouse diatur terpisah di tiap game. Matikan "enhance pointer precision" di Windows agar hasilnya sama.', 'This matches the hipfire turn per cm. Aim-down-sights/scope sensitivity, FOV and mouse acceleration are set separately in each game. Turn off Windows "Enhance pointer precision" so the result holds.')}</Note>
    </div>
  )
}
