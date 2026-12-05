import { useMemo, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { tr, useLang, useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { cn } from '@/lib/utils'
import { MONTHS, SUPPORTED_YEARS, WEEKDAYS, monthCells, monthGrid, yearHolidays, type Cell } from './calendar'
import { buildCalendarPdf, type PdfOpts } from './pdf'

const inputCls =
  'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Scales a picked image down to a JPEG data URL for the header. */
async function headerImage(file: File) {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, 600 / Math.max(img.width, img.height))
    const c = newCanvas(img.width * k, img.height * k)
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img.source, 0, 0, c.width, c.height)
    const blob = await canvasBlob(c, 'image/jpeg', 0.9)
    const url = await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = rej
      r.readAsDataURL(blob)
    })
    return { url, w: c.width, h: c.height }
  } finally {
    img.close()
  }
}

export default function Kalender() {
  const t = useT()
  const lang = useLang()
  const idx = lang === 'en' ? 1 : 0
  const nowYear = new Date().getFullYear()
  const [year, setYear] = useState(SUPPORTED_YEARS.includes(2027) ? 2027 : nowYear)
  const [scope, setScope] = useState<'year' | 'months'>('year')
  const [size, setSize] = useState<'a4' | 'a3'>('a4')
  const [landscape, setLandscape] = useState(false)
  const [mondayFirst, setMondayFirst] = useState(false)
  const [hijri, setHijri] = useState(false)
  const [pasaran, setPasaran] = useState(false)
  const [title, setTitle] = useState('')
  const [header, setHeader] = useState<PdfOpts['header']>()
  const [headerName, setHeaderName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const hol = useMemo(() => yearHolidays(year), [year])
  const covered = SUPPORTED_YEARS.includes(year)
  const extras = { hijri, pasaran }

  async function pickHeader(files: File[]) {
    setError(null)
    try {
      setHeader(await headerImage(files[0]))
      setHeaderName(files[0].name)
    } catch {
      setError(t('Gambar tidak bisa dibaca.', 'That image could not be read.'))
    }
  }

  async function download() {
    setBusy(true)
    setError(null)
    try {
      const blob = await buildCalendarPdf({ year, scope, size, landscape, mondayFirst, extras, title: title.trim(), header, lang })
      downloadBlob(blob, `kalender-${year}.pdf`)
    } catch {
      setError(t('PDF gagal dibuat.', 'Could not build the PDF.'))
    } finally {
      setBusy(false)
    }
  }

  const days = mondayFirst ? [...WEEKDAYS.slice(1), WEEKDAYS[0]] : WEEKDAYS
  const items = [...hol.entries()].sort(([a], [b]) => a.localeCompare(b))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-xs font-medium text-muted-foreground">{t('Tahun', 'Year')}</span>
          <input type="number" min={2000} max={2100} value={year} onChange={(e) => setYear(Math.min(2100, Math.max(2000, Number(e.target.value) || nowYear)))} className={inputCls} />
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-xs font-medium text-muted-foreground">{t('Judul di kepala halaman (opsional)', 'Header title (optional)')}</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder={t('mis. Toko Maju Jaya', 'e.g. Acme Store')} className={inputCls} />
        </label>
      </div>

      {!covered && (
        <ErrorNote message={t(
            `Libur nasional ${year} belum ada di data, jadi hanya hari Minggu yang merah.`,
            `National holidays for ${year} aren't in the data yet, so only Sundays are red.`,
          )} />
      )}

      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Isi', 'Layout')} value={scope} onChange={setScope} options={[{ value: 'year', label: t('Setahun, 1 halaman', 'Full year, 1 page') }, { value: 'months', label: t('Per bulan, 12 halaman', 'By month, 12 pages') }]} />
        <Segmented label={t('Kertas', 'Paper')} value={size} onChange={setSize} options={[{ value: 'a4', label: 'A4' }, { value: 'a3', label: 'A3' }]} />
        <Segmented label={t('Arah', 'Orientation')} value={landscape ? 'l' : 'p'} onChange={(v) => setLandscape(v === 'l')} options={[{ value: 'p', label: t('Potret', 'Portrait') }, { value: 'l', label: t('Lanskap', 'Landscape') }]} />
        <Segmented label={t('Awal pekan', 'Week starts')} value={mondayFirst ? 'sen' : 'min'} onChange={(v) => setMondayFirst(v === 'sen')} options={[{ value: 'min', label: t('Minggu', 'Sunday') }, { value: 'sen', label: t('Senin', 'Monday') }]} />
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hijri} onChange={(e) => setHijri(e.target.checked)} />
          {t('Tanggal Hijriah (per hari, hanya di tampilan per bulan)', 'Hijri day (per cell, month pages only)')}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={pasaran} onChange={(e) => setPasaran(e.target.checked)} />
          {t('Pasaran Jawa (hanya di tampilan per bulan)', 'Javanese pasaran (month pages only)')}
        </label>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">{t('Logo atau foto di kepala halaman (opsional)', 'Logo or photo in the page header (optional)')}</p>
        {header ? (
          <div className="flex items-center gap-3 text-sm">
            <img src={header.url} alt="" className="h-12 rounded border" />
            <span className="truncate">{headerName}</span>
            <Button variant="outline" size="sm" onClick={() => setHeader(undefined)}>{t('Hapus', 'Remove')}</Button>
          </div>
        ) : (
          <FileDrop accept="image/*" label={t('Tarik logo atau foto ke sini', 'Drop a logo or photo here')} onFiles={pickHeader} />
        )}
      </div>

      {error && <ErrorNote message={error} />}

      <Button onClick={download} disabled={busy} size="lg">
        {busy ? <Loader2 className="animate-spin" /> : <Download />}
        {t('Unduh PDF', 'Download PDF')}
      </Button>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MONTHS.map((name, i) => {
          const rows = monthGrid(monthCells(year, i + 1, { hijri: false, pasaran: false }, hol), mondayFirst)
          return (
            <div key={i} className="rounded-xl border p-3">
              <p className="mb-2 text-sm font-semibold">{name[idx]} {year}</p>
              <div className="grid grid-cols-7 text-center text-xs">
                {days.map((d, k) => (
                  <span key={k} className={cn('pb-1 text-muted-foreground', (mondayFirst ? k === 6 : k === 0) && 'text-red-600')}>{d[idx]}</span>
                ))}
                {rows.flat().map((c: Cell | null, k) => (
                  <span key={k} className={cn('py-0.5', c && (c.holiday ? (c.cuti ? 'font-semibold text-orange-600' : 'font-semibold text-red-600') : c.weekday === 0 && 'text-red-600'))}>
                    {c?.day ?? ''}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="space-y-1 text-sm">
        <p className="font-medium">{t('Libur dan cuti bersama', 'Holidays and joint leave')} {year}</p>
        {items.length === 0 && <p className="text-muted-foreground">{t('Belum ada data.', 'No data yet.')}</p>}
        {items.map(([iso, h]) => (
          <p key={iso} className={h.cuti ? 'text-orange-600' : 'text-red-600'}>
            {new Date(iso + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })} · {h.name}
          </p>
        ))}
        <p className="pt-2 text-xs text-muted-foreground">
          {tr(
            'Sumber: SKB 3 Menteri (Menag, Menaker, MenPANRB) 2027, diumumkan 15 September 2026. Daftar cuti bersama 2027 di sini belum lengkap (SKB menetapkan 8 hari): cocokkan dengan teks SKB resmi sebelum mencetak. Tanggal Hijriah memakai kalender Umm al-Qura dan bisa berbeda satu hari dari penetapan Kemenag.',
            'Source: the 2027 joint ministerial decree (Religious Affairs, Manpower, Administrative Reform), announced 15 September 2026. The 2027 joint-leave list here is incomplete (the decree sets 8 days): check the official text before printing. Hijri days use the Umm al-Qura calendar and can differ by a day from the Ministry’s announcement.',
          )}
        </p>
      </div>
    </div>
  )
}
