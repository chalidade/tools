import { useMemo, useRef, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { useRoute } from '@/lib/route'
import { locale, useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { printElement } from '@/lib/print'
import { PACKAGED } from '@/lib/packaged'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { Segmented } from '@/components/tool/Segmented'
import { LocationPicker, spotForPage, type Spot } from '../jadwal-sholat/Location'
import { clock, prayerTimes, type PrayerKey } from '../jadwal-sholat/prayer'
import { addDaysISO, currentRamadan, type Version } from './ramadan'

const inputCls =
  'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

const COLS: { key: PrayerKey; label: [string, string] }[] = [
  { key: 'imsak', label: ['Imsak', 'Imsak'] },
  { key: 'subuh', label: ['Subuh', 'Fajr'] },
  { key: 'terbit', label: ['Terbit', 'Sunrise'] },
  { key: 'zuhur', label: ['Zuhur', 'Dhuhr'] },
  { key: 'asar', label: ['Asar', 'Asr'] },
  { key: 'maghrib', label: ['Maghrib', 'Maghrib'] },
  { key: 'isya', label: ['Isya', 'Isha'] },
]

function localISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Imsakiyah() {
  const t = useT()
  const lang = useLang()
  const idx = lang === 'en' ? 1 : 0
  const { slug } = useRoute()
  const today = localISO()
  const ramadan = currentRamadan(today)
  const [spot, setSpot] = useState<Spot>(() => spotForPage(slug))
  const [version, setVersion] = useState<Version>('pemerintah')
  const [start, setStart] = useState(ramadan.start)
  const [heading, setHeading] = useState('')
  const [busy, setBusy] = useState(false)
  const sheet = useRef<HTMLDivElement>(null)

  const days = ramadan.days[version]
  const rows = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return []
    return Array.from({ length: days }, (_, i) => {
      const iso = addDaysISO(start, i)
      const [y, m, d] = iso.split('-').map(Number)
      return { day: i + 1, iso, t: prayerTimes(y, m, d, spot) }
    })
  }, [start, days, spot])

  const dateLabel = (iso: string, opts: Intl.DateTimeFormatOptions) => {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale(), { ...opts, timeZone: 'UTC' })
  }
  const title = t(`Jadwal Imsakiyah Ramadan ${ramadan.hijri} H`, `Ramadan ${ramadan.hijri} AH Timetable`)
  const place = `${spot.name} · ${rows.length ? `${dateLabel(rows[0].iso, { day: 'numeric', month: 'long' })} – ${dateLabel(rows[rows.length - 1].iso, { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}`

  const saveImage = async () => {
    if (!rows.length) return
    setBusy(true)
    try {
      await document.fonts?.ready
      const W = 1080
      const rowH = 40
      const top = heading ? 230 : 170
      const H = top + 60 + rows.length * rowH + 90
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')!
      const font = (w: number, s: number) => `${w} ${s}px Geist, system-ui, sans-serif`
      g.fillStyle = '#0b0b0c'
      g.fillRect(0, 0, W, H)
      g.textAlign = 'center'
      let y = 70
      if (heading) {
        g.fillStyle = '#c6f432'
        g.font = font(700, 40)
        g.fillText(heading, W / 2, y)
        y += 55
      }
      g.fillStyle = '#ffffff'
      g.font = font(700, heading ? 34 : 44)
      g.fillText(title, W / 2, y)
      y += 46
      g.fillStyle = '#a1a1aa'
      g.font = font(400, 26)
      g.fillText(place, W / 2, y)
      // Table
      const x0 = 40
      const cols = [{ label: t('Rmd', 'Day'), w: 70 }, { label: t('Tanggal', 'Date'), w: 160 }, ...COLS.map((col) => ({ label: col.label[idx], w: 110 }))]
      const head = top
      g.fillStyle = '#1c1c1f'
      g.fillRect(x0, head, W - 2 * x0, 52)
      g.font = font(600, 22)
      let x = x0
      for (const col of cols) {
        g.fillStyle = col.label === COLS[0].label[idx] || col.label === COLS[5].label[idx] ? '#c6f432' : '#d4d4d8'
        g.fillText(col.label, x + col.w / 2, head + 34)
        x += col.w
      }
      rows.forEach((r, i) => {
        const ry = head + 52 + i * rowH
        if (i % 2 === 1) {
          g.fillStyle = '#141416'
          g.fillRect(x0, ry, W - 2 * x0, rowH)
        }
        const cells = [String(r.day), dateLabel(r.iso, { weekday: 'short', day: 'numeric', month: 'short' }), ...COLS.map((col) => clock(r.t[col.key]))]
        let cx = x0
        cells.forEach((v, j) => {
          const strong = j === 2 || j === 7
          g.fillStyle = strong ? '#c6f432' : '#e4e4e7'
          g.font = font(strong ? 700 : 400, j === 1 ? 20 : 22)
          g.fillText(v, cx + cols[j].w / 2, ry + 27)
          cx += cols[j].w
        })
      })
      g.fillStyle = '#71717a'
      g.font = font(400, 20)
      g.fillText(t('Metode Kemenag RI · Imsak 10 menit sebelum Subuh', 'Kemenag RI method · Imsak 10 min before Fajr') + (PACKAGED ? '' : ' · lab.covatom.com/imsakiyah'), W / 2, H - 40)
      const blob = await canvasBlob(c, 'image/png')
      downloadBlob(blob, `imsakiyah-${ramadan.hijri}-${spot.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <LocationPicker spot={spot} onChange={setSpot} />
        <div className="flex flex-wrap items-end gap-4">
          <Segmented
            label={t('Awal Ramadan & Idul Fitri', 'Start of Ramadan & Eid')}
            value={version}
            onChange={setVersion}
            options={[
              { value: 'pemerintah', label: t(`Pemerintah (${ramadan.days.pemerintah} hari)`, `Government (${ramadan.days.pemerintah} days)`) },
              { value: 'muhammadiyah', label: t(`Muhammadiyah (${ramadan.days.muhammadiyah} hari)`, `Muhammadiyah (${ramadan.days.muhammadiyah} days)`) },
            ]}
          />
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('1 Ramadan', '1 Ramadan')}
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={cn(inputCls, 'block w-auto')} />
          </label>
        </div>
        <label className="block max-w-md space-y-1 text-xs font-medium text-muted-foreground">
          {t('Judul di atas jadwal (opsional)', 'Heading above the timetable (optional)')}
          <input
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            maxLength={60}
            placeholder={t('mis. Masjid Al-Ikhlas', 'e.g. Al-Ikhlas Mosque')}
            className={inputCls}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => sheet.current && printElement(sheet.current, 'portrait')}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
          >
            <Printer className="size-4" />
            {t('Cetak / simpan PDF', 'Print / save as PDF')}
          </button>
          <button
            type="button"
            onClick={saveImage}
            disabled={busy || !rows.length}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
          >
            <Download className="size-4" />
            {t('Unduh gambar (WA/IG)', 'Download image (WhatsApp/Instagram)')}
          </button>
        </div>
      </div>

      {rows.length > 0 && (
        <section ref={sheet} className="space-y-3">
          <div className="text-center">
            {heading && <p className="text-lg font-semibold">{heading}</p>}
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{place}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-136 text-sm tabular-nums">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 text-left font-medium">{t('Rmd', 'Day')}</th>
                  <th className="px-2 py-2 text-left font-medium">{t('Tanggal', 'Date')}</th>
                  {COLS.map((col) => (
                    <th key={col.key} className={cn('px-2 py-2 text-right font-medium', (col.key === 'imsak' || col.key === 'maghrib') && 'text-foreground')}>
                      {col.label[idx]}
                      {col.key === 'maghrib' && <span className="block text-[10px] font-normal text-muted-foreground">{t('buka puasa', 'iftar')}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.iso} className={cn('border-t', r.iso === today && 'bg-primary/10')}>
                    <td className="px-2 py-1.5 font-medium">{r.day}</td>
                    <td className="px-2 py-1.5 whitespace-nowrap">{dateLabel(r.iso, { weekday: 'short', day: 'numeric', month: 'short' })}</td>
                    {COLS.map((col) => (
                      <td key={col.key} className={cn('px-2 py-1.5 text-right', (col.key === 'imsak' || col.key === 'maghrib') && 'font-semibold')}>
                        {clock(r.t[col.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'Metode Kemenag RI (Subuh 20°, Isya 18°, ihtiyat 2 menit), Imsak 10 menit sebelum Subuh. Dihitung di perangkatmu; bisa selisih 1–2 menit dari jadwal resmi daerah.',
              'Kemenag RI method (Fajr 20°, Isha 18°, 2-minute margin), Imsak 10 minutes before Fajr. Computed on your device; may differ by 1–2 minutes from the official local timetable.',
            )}
          </p>
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          `Awal Ramadan ${ramadan.hijri} H: pemerintah menetapkannya lewat sidang isbat sehari sebelumnya, jadi tanggal di sini masih perkiraan (kriteria MABIMS, Idul Fitri 10 Maret 2027 menurut SKB 3 Menteri). Muhammadiyah menetapkan 1 Ramadan 8 Februari 2027 dan Idul Fitri 9 Maret 2027. Geser tanggal 1 Ramadan bila hasil sidang isbat berbeda.`,
          `Start of Ramadan ${ramadan.hijri} AH: Indonesia’s government sets it at the sighting meeting (sidang isbat) the evening before, so the date here is a forecast (MABIMS criteria; Eid on 10 March in the official holiday decree). Muhammadiyah has set 1 Ramadan on 8 February 2027 and Eid on 9 March 2027. Move the 1 Ramadan date if the announcement differs.`,
        )}
      </p>
    </div>
  )
}
