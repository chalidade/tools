import { useEffect, useRef } from 'react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { playTone, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { DEFAULT_SPOT, LocationPicker, type Spot } from '@/tools/jadwal-sholat/Location'
import { prayerTimes, clock, type PrayerKey } from '@/tools/jadwal-sholat/prayer'
import { HIJRI_MONTHS, toHijri, utcDate } from '@/tools/hijriah/hijri'

// The mosque wall clock for a TV or old tablet: big clock at the mosque's own
// time zone, Gregorian and Hijri dates, today's prayer times, a countdown to
// the next one, then an iqamah countdown after each adhan and a quiet
// "prayer in progress" screen, with a running text for announcements.
// Everything is computed on the device, so it keeps working offline.

type Shown = 'subuh' | 'zuhur' | 'asar' | 'maghrib' | 'isya'
const SHOWN: Shown[] = ['subuh', 'zuhur', 'asar', 'maghrib', 'isya']
const NAMES: Record<PrayerKey, [string, string]> = { imsak: ['Imsak', 'Imsak'], subuh: ['Subuh', 'Fajr'], terbit: ['Terbit', 'Sunrise'], dhuha: ['Duha', 'Duha'], zuhur: ['Zuhur', 'Dhuhr'], asar: ['Asar', 'Asr'], maghrib: ['Magrib', 'Maghrib'], isya: ['Isya', 'Isha'] }
const DAYS: [string, string][] = [['Minggu', 'Sunday'], ['Senin', 'Monday'], ['Selasa', 'Tuesday'], ['Rabu', 'Wednesday'], ['Kamis', 'Thursday'], ['Jumat', 'Friday'], ['Sabtu', 'Saturday']]
const MONTHS: [string, string][] = [['Januari', 'January'], ['Februari', 'February'], ['Maret', 'March'], ['April', 'April'], ['Mei', 'May'], ['Juni', 'June'], ['Juli', 'July'], ['Agustus', 'August'], ['September', 'September'], ['Oktober', 'October'], ['November', 'November'], ['Desember', 'December']]

interface Settings {
  masjid: string
  spot: Spot
  iqamah: Record<Shown, string>
  adhan: string
  pray: string
  running: string
  hijriOffset: number
  sound: boolean
}
const pad = (n: number) => String(n).padStart(2, '0')
const mmss = (sec: number) => `${pad(Math.floor(sec / 60))}:${pad(Math.floor(sec % 60))}`
const hms = (sec: number) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(Math.floor(sec % 60))}`

export default function JamMasjid() {
  const t = useT()
  const [s, setS] = useSaved<Settings>('jam-masjid-digital', () => ({
    masjid: 'Masjid Al-Ikhlas',
    spot: DEFAULT_SPOT,
    iqamah: { subuh: '10', zuhur: '10', asar: '10', maghrib: '7', isya: '10' },
    adhan: '4',
    pray: '10',
    running: 'Luruskan dan rapatkan shaf · Matikan atau senyapkan HP saat salat · Kotak infak tersedia di depan mimbar',
    hijriOffset: 0,
    sound: true,
  }))
  const stage = useStage({ landscape: true })
  const now = useNow(1000)
  useWakeLock(stage.full)

  // The mosque's wall time, whatever the device's own zone is.
  const local = new Date(now + s.spot.tz * 3_600_000)
  const y = local.getUTCFullYear()
  const m = local.getUTCMonth() + 1
  const d = local.getUTCDate()
  const secOfDay = local.getUTCHours() * 3600 + local.getUTCMinutes() * 60 + local.getUTCSeconds()
  // Whole minutes, as shown, so the adhan screen starts on the displayed time.
  const raw = prayerTimes(y, m, d, s.spot)
  const times = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v === null ? null : Math.round(v)])) as typeof raw
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1))
  const tSubuh = prayerTimes(tomorrow.getUTCFullYear(), tomorrow.getUTCMonth() + 1, tomorrow.getUTCDate(), s.spot).subuh
  const tSubuhMin = tSubuh === null ? null : Math.round(tSubuh)
  const friday = local.getUTCDay() === 5
  const hDate = utcDate(y, m, d)
  hDate.setUTCDate(hDate.getUTCDate() + s.hijriOffset)
  const h = toHijri(hDate)
  const name = (k: PrayerKey) => (k === 'zuhur' && friday ? t('Jumat', 'Jumuah') : t(NAMES[k][0], NAMES[k][1]))

  // Phase: adhan → iqamah countdown → prayer, or the countdown to the next one.
  const adhanSec = (Number(s.adhan) || 0) * 60
  const praySec = (Number(s.pray) || 0) * 60
  let phase: { kind: 'normal' | 'adhan' | 'iqamah' | 'pray'; key: Shown; left: number } = { kind: 'normal', key: 'subuh', left: 0 }
  for (const k of SHOWN) {
    const at = times[k]
    if (at === null) continue
    const since = secOfDay - at * 60
    const iq = friday && k === 'zuhur' ? 0 : (Number(s.iqamah[k]) || 0) * 60
    if (since >= 0 && since < adhanSec) phase = { kind: 'adhan', key: k, left: adhanSec - since }
    else if (iq && since >= 0 && since < iq) phase = { kind: 'iqamah', key: k, left: iq - since }
    else if (!(friday && k === 'zuhur') && since >= Math.max(iq, adhanSec) && since < Math.max(iq, adhanSec) + praySec) phase = { kind: 'pray', key: k, left: Math.max(iq, adhanSec) + praySec - since }
  }
  const nextKey = SHOWN.find((k) => times[k] !== null && times[k]! * 60 > secOfDay)
  const nextIn = nextKey ? times[nextKey]! * 60 - secOfDay : tSubuhMin !== null ? 86400 - secOfDay + tSubuhMin * 60 : 0
  const nextName = nextKey ? name(nextKey) : t(NAMES.subuh[0], NAMES.subuh[1])

  // A tone when the adhan time comes and when the iqamah countdown ends.
  const last = useRef('')
  useEffect(() => {
    if (!s.sound) return
    const mark = phase.kind === 'adhan' || phase.kind === 'pray' ? `${phase.kind}:${phase.key}:${d}` : ''
    if (mark && mark !== last.current && last.current !== '') playTone('bell', 0.7)
    last.current = mark || 'idle'
  }, [phase.kind, phase.key, d, s.sound])

  const big = stage.full
  const dateLine = `${t(DAYS[local.getUTCDay()][0], DAYS[local.getUTCDay()][1])}, ${d} ${t(MONTHS[m - 1][0], MONTHS[m - 1][1])} ${y}`
  const hijriLine = `${h.day} ${t(HIJRI_MONTHS[h.month - 1][0], HIJRI_MONTHS[h.month - 1][1])} ${h.year} H`

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={s.masjid} className="overflow-hidden rounded-2xl border bg-neutral-950 text-white">
        <style>{'@keyframes toowl-marquee{from{transform:translateX(100%)}to{transform:translateX(-100%)}}.toowl-marquee{animation:toowl-marquee 30s linear infinite}@media (prefers-reduced-motion:reduce){.toowl-marquee{animation:none;transform:none}}'}</style>
        <div className={`flex flex-col bg-neutral-950 text-white ${big ? 'flex-1 rounded-xl p-[2vw]' : 'p-4 sm:p-6'}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className={`font-semibold ${big ? 'text-[3vw]' : 'text-xl sm:text-2xl'}`}>{s.masjid}</p>
              <p className={`text-white/60 ${big ? 'text-[1.5vw]' : 'text-xs'}`}>{s.spot.name}</p>
            </div>
            <div className={`text-right ${big ? 'text-[1.8vw]' : 'text-sm'}`}>
              <p>{dateLine}</p>
              <p className="text-amber-300">{hijriLine}</p>
            </div>
          </div>

          <div className={`flex flex-1 flex-col items-center justify-center text-center ${big ? 'py-[2vw]' : 'py-6'}`}>
            {phase.kind === 'normal' && (
              <>
                <p className={`font-mono font-bold tabular-nums leading-none ${big ? 'text-[14vw]' : 'text-6xl sm:text-8xl'}`}>{pad(local.getUTCHours())}:{pad(local.getUTCMinutes())}<span className="text-white/40">:{pad(local.getUTCSeconds())}</span></p>
                <p className={`mt-3 text-white/80 ${big ? 'text-[2.4vw]' : 'text-base sm:text-lg'}`}>{t(`Menuju ${nextName}`, `${nextName} in`)} <span className="font-mono font-semibold text-amber-300 tabular-nums">−{hms(nextIn)}</span></p>
              </>
            )}
            {phase.kind === 'adhan' && (
              <>
                <p className={`text-amber-300 ${big ? 'text-[3vw]' : 'text-xl'}`}>{t('Waktu salat', 'Time for')} {name(phase.key)}</p>
                <p className={`font-bold ${big ? 'text-[10vw]' : 'text-5xl sm:text-7xl'}`}>{t('ADZAN', 'ADHAN')}</p>
              </>
            )}
            {phase.kind === 'iqamah' && (
              <>
                <p className={`text-amber-300 ${big ? 'text-[3vw]' : 'text-xl'}`}>{t('Iqamah', 'Iqamah')} {name(phase.key)}</p>
                <p className={`font-mono font-bold tabular-nums ${big ? 'text-[16vw]' : 'text-7xl sm:text-9xl'}`}>{mmss(phase.left)}</p>
              </>
            )}
            {phase.kind === 'pray' && (
              <>
                <p className={`font-bold ${big ? 'text-[7vw]' : 'text-4xl sm:text-6xl'}`}>{t('Salat sedang berlangsung', 'Prayer in progress')}</p>
                <p className={`mt-2 text-white/70 ${big ? 'text-[2.4vw]' : 'text-base'}`}>{t('Luruskan dan rapatkan shaf · Senyapkan HP', 'Straighten the rows · Silence your phone')}</p>
              </>
            )}
          </div>

          <div className={`grid grid-cols-3 gap-2 sm:grid-cols-6 ${big ? 'gap-[1vw]' : ''}`}>
            {(['subuh', 'terbit', 'zuhur', 'asar', 'maghrib', 'isya'] as PrayerKey[]).map((k) => {
              const active = k === (phase.kind === 'normal' ? nextKey : phase.key)
              return (
                <div key={k} className={`rounded-xl text-center ${active ? 'bg-amber-300 text-neutral-950' : 'bg-white/10'} ${big ? 'p-[1vw]' : 'p-2'}`}>
                  <p className={`${big ? 'text-[1.7vw]' : 'text-xs'} ${active ? '' : 'text-white/70'}`}>{name(k)}</p>
                  <p className={`font-mono font-semibold tabular-nums ${big ? 'text-[3.2vw]' : 'text-lg sm:text-xl'}`}>{clock(times[k])}</p>
                </div>
              )
            })}
          </div>
          {s.running.trim() && (
            <div className={`mt-3 overflow-hidden whitespace-nowrap rounded-lg bg-white/5 ${big ? 'py-[0.8vw] text-[2vw]' : 'py-1.5 text-sm'}`}>
              <p className="toowl-marquee inline-block">{s.running}</p>
            </div>
          )}
        </div>
      </Stage>

      <StageButton onClick={() => { unlockAudio(); stage.enter() }} />
      <details className="rounded-xl border p-3" open>
        <summary className="cursor-pointer text-sm font-medium">{t('Pengaturan', 'Settings')}</summary>
        <div className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('Nama masjid/musala', 'Mosque name')} numeric={false} value={s.masjid} onChange={(v) => setS({ ...s, masjid: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Koreksi tanggal Hijriah', 'Hijri date correction')}
              <select className={inputCls} value={s.hijriOffset} onChange={(e) => setS({ ...s, hijriOffset: Number(e.target.value) })}>
                {[-2, -1, 0, 1, 2].map((o) => <option key={o} value={o}>{o > 0 ? `+${o}` : o} {t('hari', 'day(s)')}</option>)}
              </select>
            </label>
          </div>
          <LocationPicker spot={s.spot} onChange={(spot) => setS({ ...s, spot })} />
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-7">
            {SHOWN.map((k) => <Field key={k} label={t(`Iqamah ${NAMES[k][0]} (mnt)`, `${NAMES[k][1]} iqamah (min)`)} value={s.iqamah[k]} onChange={(v) => setS({ ...s, iqamah: { ...s.iqamah, [k]: v } })} />)}
            <Field label={t('Layar adzan (mnt)', 'Adhan screen (min)')} value={s.adhan} onChange={(v) => setS({ ...s, adhan: v })} />
            <Field label={t('Layar salat (mnt)', 'Prayer screen (min)')} value={s.pray} onChange={(v) => setS({ ...s, pray: v })} />
          </div>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Teks berjalan', 'Running text')}<textarea rows={2} className={inputCls} value={s.running} onChange={(e) => setS({ ...s, running: e.target.value })} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.sound} onChange={(e) => setS({ ...s, sound: e.target.checked })} />{t('Bunyi penanda saat adzan dan saat iqamah', 'A tone at the adhan time and at iqamah')}</label>
        </div>
      </details>
      <Note>{t('Jadwal dihitung di perangkat dengan kriteria Kemenag (Subuh 20°, Isya 18°, ihtiyat 2 menit) memakai zona waktu kota yang dipilih, jadi tetap jalan tanpa internet. Pada hari Jumat, Zuhur tampil sebagai Jumat tanpa hitung mundur iqamah. Biarkan halaman terbuka dalam layar penuh; layar dijaga tetap menyala bila perangkat mengizinkan.', 'Times are computed on the device with the Kemenag criteria (Fajr 20°, Isha 18°, 2-minute margin) in the chosen city’s time zone, so it works offline. On Fridays Dhuhr shows as Jumuah with no iqamah countdown. Keep the page open in full screen; the screen is kept awake where the device allows it.')}</Note>
    </div>
  )
}
