import { useEffect, useMemo, useState } from 'react'
import { Download, ImagePlus, Shuffle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { dateColumns, dutyRoster, namesFromCsv, parseNames, type DateMode } from './daftar'
import { attendancePdf, attendanceXlsx, DAY_NAMES, rosterPdf, rosterXlsx, type Header, type Paper } from './output'

const KEY = 'tools.daftar-hadir'
const inputCls = 'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const today = () => new Date().toLocaleDateString('en-CA')

async function smallLogo(file: File): Promise<string> {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, 300 / Math.max(img.width, img.height))
    const c = newCanvas(img.width * k, img.height * k)
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img.source, 0, 0, c.width, c.height)
    const blob = await canvasBlob(c, 'image/jpeg', 0.9)
    return await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = () => rej(r.error)
      r.readAsDataURL(blob)
    })
  } finally {
    img.close()
  }
}

interface Saved {
  names: string
  title: string
  subtitle: string
  logo: string
}

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && typeof s === 'object') return { names: '', title: '', subtitle: '', logo: '', ...s }
  } catch {
    /* storage blocked or empty */
  }
  return { names: '', title: '', subtitle: '', logo: '' }
}

export default function DaftarHadir() {
  const t = useT()
  const [saved, setSaved] = useState(load)
  const [mode, setMode] = useState<'hadir' | 'piket'>('hadir')
  const [paper, setPaper] = useState<Paper>('a4')
  const [landscape, setLandscape] = useState(false)
  const [dateMode, setDateMode] = useState<DateMode>('daily')
  const [start, setStart] = useState(today)
  const [count, setCount] = useState('10')
  const [weekdaysOnly, setWeekdaysOnly] = useState(true)
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5])
  const [weeks, setWeeks] = useState('4')
  const [perDay, setPerDay] = useState('2')
  const [random, setRandom] = useState(false)
  const [seed, setSeed] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
    } catch {
      /* storage blocked or full */
    }
  }, [saved])

  const names = useMemo(() => parseNames(saved.names), [saved.names])
  const dates = useMemo(() => dateColumns(start, Math.min(60, Number(count) || 0), dateMode, weekdaysOnly), [start, count, dateMode, weekdaysOnly])
  const shifts = useMemo(() => dutyRoster(names, days, Math.min(52, Number(weeks) || 1), Number(perDay) || 1, random, seed), [names, days, weeks, perDay, random, seed])
  const dayNames = DAY_NAMES()

  const header = (): Header => ({
    title: saved.title || (mode === 'hadir' ? t('Daftar Hadir', 'Attendance Sheet') : t('Jadwal Piket', 'Duty Roster')),
    subtitle: saved.subtitle,
    logo: saved.logo,
    paper,
    landscape,
  })

  async function importCsv(file: File | undefined) {
    if (!file) return
    setError(null)
    const list = namesFromCsv(await file.text())
    if (!list.length) return setError(t('Tidak ada nama di file ini.', 'No names found in this file.'))
    setSaved((s) => ({ ...s, names: list.join('\n') }))
  }

  async function pickLogo(file: File | undefined) {
    if (!file) return
    try {
      const logo = await smallLogo(file)
      setSaved((s) => ({ ...s, logo }))
    } catch {
      setError(t('Gambar tidak bisa dibuka.', 'The image could not be opened.'))
    }
  }

  async function make(kind: 'pdf' | 'xlsx') {
    setError(null)
    if (!names.length) return setError(t('Isi daftar nama dulu.', 'Add some names first.'))
    if (mode === 'piket' && !days.length) return setError(t('Pilih minimal satu hari piket.', 'Pick at least one duty day.'))
    setBusy(true)
    try {
      const h = header()
      const base = mode === 'hadir' ? 'daftar-hadir' : 'jadwal-piket'
      const blob =
        mode === 'hadir'
          ? kind === 'pdf' ? await attendancePdf(h, names, dates) : await attendanceXlsx(h, names, dates)
          : kind === 'pdf' ? await rosterPdf(h, shifts, days) : await rosterXlsx(h, shifts)
      downloadBlob(blob, `${base}.${kind}`)
    } catch {
      setError(t('File gagal dibuat. Coba lagi.', 'The file could not be made. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  const field = (label: string, el: React.ReactNode) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      {el}
    </label>
  )

  return (
    <div className="space-y-6">
      <Segmented label={t('Buat', 'Make')} value={mode} onChange={setMode} options={[{ value: 'hadir', label: t('Daftar hadir', 'Attendance sheet') }, { value: 'piket', label: t('Jadwal piket', 'Duty roster') }]} />

      <section className="space-y-2">
        {field(
          `${t('Daftar nama', 'Names')} (${names.length})`,
          <textarea rows={8} value={saved.names} onChange={(e) => setSaved({ ...saved, names: e.target.value })} placeholder={t('Satu nama per baris. Tempel dari Excel atau Word juga bisa.', 'One name per line. Pasting from Excel or Word works too.')} className={inputCls} />,
        )}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
          {t('Impor file CSV', 'Import a CSV file')}
          <input type="file" accept=".csv,text/csv,text/plain" className="sr-only" onChange={(e) => void importCsv(e.target.files?.[0])} />
        </label>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {field(t('Judul', 'Title'), <input value={saved.title} onChange={(e) => setSaved({ ...saved, title: e.target.value })} placeholder={mode === 'hadir' ? t('Daftar Hadir', 'Attendance Sheet') : t('Jadwal Piket', 'Duty Roster')} className={inputCls} />)}
        {field(t('Keterangan (kelas, kegiatan, lokasi)', 'Subtitle (class, event, place)'), <input value={saved.subtitle} onChange={(e) => setSaved({ ...saved, subtitle: e.target.value })} className={inputCls} />)}
        <div className="space-y-1 text-xs font-medium text-muted-foreground">
          Logo
          <div className="flex items-center gap-2">
            {saved.logo ? (
              <>
                <img src={saved.logo} alt="" className="h-10 max-w-24 rounded-lg border bg-white object-contain" />
                <Button variant="ghost" size="icon" aria-label={t('Hapus logo', 'Remove logo')} onClick={() => setSaved({ ...saved, logo: '' })}>
                  <X />
                </Button>
              </>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm text-foreground hover:bg-muted">
                <ImagePlus className="size-4" />
                {t('Pilih gambar', 'Choose image')}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => void pickLogo(e.target.files?.[0])} />
              </label>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <Segmented label={t('Kertas', 'Paper')} value={paper} onChange={setPaper} options={[{ value: 'a4', label: 'A4' }, { value: 'f4', label: 'F4' }, { value: 'letter', label: 'Letter' }]} />
          <Segmented label={t('Arah', 'Orientation')} value={landscape ? 'l' : 'p'} onChange={(v) => setLandscape(v === 'l')} options={[{ value: 'p', label: t('Potret', 'Portrait') }, { value: 'l', label: t('Lanskap', 'Landscape') }]} />
        </div>
      </section>

      {mode === 'hadir' ? (
        <section className="space-y-4">
          <Segmented label={t('Kolom tanggal', 'Date columns')} value={dateMode} onChange={setDateMode} options={[{ value: 'daily', label: t('Harian', 'Daily') }, { value: 'weekly', label: t('Mingguan', 'Weekly') }, { value: 'blank', label: t('Kosong', 'Blank') }]} />
          <div className="grid gap-4 sm:grid-cols-3">
            {dateMode !== 'blank' && field(t('Mulai tanggal', 'Start date'), <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} />)}
            {field(t('Jumlah kolom (maks. 60)', 'Columns (max 60)'), <input inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} className={inputCls} />)}
            {dateMode === 'daily' && (
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" checked={weekdaysOnly} onChange={(e) => setWeekdaysOnly(e.target.checked)} className="size-4 accent-[var(--brand-2)]" />
                {t('Lewati Sabtu', 'Skip Saturdays')}
              </label>
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Hari piket', 'Duty days')}</p>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <Button key={d} size="sm" variant={days.includes(d) ? 'default' : 'outline'} aria-pressed={days.includes(d)} onClick={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])}>
                  {dayNames[d]}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {field(t('Jumlah minggu (maks. 52)', 'Weeks (max 52)'), <input inputMode="numeric" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={inputCls} />)}
            {field(t('Orang per hari', 'People per day'), <input inputMode="numeric" value={perDay} onChange={(e) => setPerDay(e.target.value)} className={inputCls} />)}
            <div className="space-y-1">
              <Segmented label={t('Pembagian', 'Assignment')} value={random ? 'r' : 'e'} onChange={(v) => setRandom(v === 'r')} options={[{ value: 'e', label: t('Urut rata', 'In order') }, { value: 'r', label: t('Acak', 'Shuffled') }]} />
            </div>
          </div>
          {random && (
            <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
              <Shuffle />
              {t('Acak ulang', 'Shuffle again')}
            </Button>
          )}
          {shifts.length > 0 && (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">{t('Minggu', 'Week')}</th>
                    {[...new Set(shifts.map((s) => s.day))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => (
                      <th key={d} className="px-3 py-2">{dayNames[d]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...new Set(shifts.map((s) => s.week))].slice(0, 6).map((w) => (
                    <tr key={w} className="border-t align-top">
                      <td className="px-3 py-2 font-medium">{w}</td>
                      {[...new Set(shifts.map((s) => s.day))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => (
                        <td key={d} className="px-3 py-2">{shifts.find((s) => s.week === w && s.day === d)?.names.join(', ')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void make('pdf')} disabled={busy}>
          <Download />
          {t('Unduh PDF', 'Download PDF')}
        </Button>
        <Button variant="outline" onClick={() => void make('xlsx')} disabled={busy}>
          <Download />
          {t('Unduh Excel', 'Download Excel')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('Daftar nama, judul, dan logo tersimpan di browser ini supaya bisa dipakai lagi; tidak dikirim ke mana pun.', 'The names, title and logo are kept in this browser for next time; nothing is sent anywhere.')}</p>
    </div>
  )
}
