import { useEffect, useMemo, useState } from 'react'
import { FileDown, FileSpreadsheet, ImagePlus, Loader2, Shuffle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { locale, tr, useT } from '@/lib/i18n'
import { decodeImage, newCanvas } from '@/lib/image'
import { parseNames, roster, tablePdf, tableXlsx, type Paper, type Table } from './sheet'

type Mode = 'hadir' | 'piket'
type Style = 'ttd' | 'tanggal'

const KEY = 'tools.daftar-hadir'
const inputCls = 'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const DAY_SETS: Record<number, number[]> = { 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [1, 2, 3, 4, 5, 6, 0] }

interface Saved {
  names: string
  title: string
  subtitle: string
  logo?: string
  signer: string
}

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && typeof s.names === 'string') return s
  } catch {
    /* empty or blocked */
  }
  return { names: '', title: '', subtitle: '', signer: '' }
}

const dayName = (d: number) => new Date(2024, 0, 7 + d).toLocaleDateString(locale(), { weekday: 'long' }) // 7 Jan 2024 was a Sunday

/** `count` dates from `start`, skipping Saturdays and Sundays when asked. */
function dateColumns(start: string, count: number, skipWeekend: boolean) {
  const out: string[] = []
  const d = new Date(start + 'T00:00:00')
  if (isNaN(+d)) return Array.from({ length: count }, (_, i) => String(i + 1))
  while (out.length < count) {
    const wd = d.getDay()
    if (!skipWeekend || (wd !== 0 && wd !== 6)) out.push(d.toLocaleDateString(locale(), { day: '2-digit', month: '2-digit' }))
    d.setDate(d.getDate() + 1)
  }
  return out
}

export default function DaftarHadir() {
  const t = useT()
  const [saved, setSaved] = useState<Saved>(load)
  const [mode, setMode] = useState<Mode>('hadir')
  const [style, setStyle] = useState<Style>('ttd')
  const [extra, setExtra] = useState(() => tr('Instansi / Kelas', 'Organisation / Class'))
  const [start, setStart] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [count, setCount] = useState(10)
  const [skipWeekend, setSkipWeekend] = useState(true)
  const [days, setDays] = useState(5)
  const [perDayRandom, setPerDayRandom] = useState(false)
  const [seed, setSeed] = useState(0)
  const [paper, setPaper] = useState<Paper>('a4')
  const [blank, setBlank] = useState(5)
  const [busy, setBusy] = useState<'pdf' | 'xlsx' | null>(null)
  const [error, setError] = useState('')
  const set = <K extends keyof Saved>(k: K, v: Saved[K]) => setSaved((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
    } catch {
      /* storage blocked */
    }
  }, [saved])

  const names = useMemo(() => parseNames(saved.names), [saved.names])
  // A new shuffle each time `seed` changes (the "Acak ulang" button).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groups = useMemo(() => roster(names, days, perDayRandom), [names, days, perDayRandom, seed])

  const table: Table = useMemo(() => {
    const base = { title: saved.title, subtitle: saved.subtitle, logo: saved.logo, paper, signer: saved.signer }
    if (mode === 'piket') {
      const ds = DAY_SETS[days]
      const rows = Math.max(1, ...groups.map((g) => g.length))
      return {
        ...base,
        title: saved.title || tr('Jadwal Piket', 'Duty Roster'),
        columns: ds.map((d) => ({ header: dayName(d), w: 10 })),
        rows: Array.from({ length: rows }, (_, r) => groups.map((g) => g[r] ?? '')),
        rowHeight: 22,
        landscape: days > 5,
      }
    }
    const list = [...names, ...Array.from({ length: blank }, () => '')]
    if (style === 'ttd') {
      const cols = [
        { header: 'No', w: 3, align: 'center' as const },
        { header: tr('Nama', 'Name'), w: 16 },
        ...(extra.trim() ? [{ header: extra.trim(), w: 10 }] : []),
        { header: tr('Tanda tangan', 'Signature'), w: 11 },
      ]
      return {
        ...base,
        title: saved.title || tr('Daftar Hadir', 'Attendance List'),
        columns: cols,
        rows: list.map((n, i) => [String(i + 1), n, ...(extra.trim() ? [''] : []), `${i + 1}.`]),
        rowHeight: 26,
        landscape: false,
      }
    }
    const dates = dateColumns(start, count, skipWeekend)
    return {
      ...base,
      title: saved.title || tr('Daftar Hadir', 'Attendance List'),
      columns: [{ header: 'No', w: 3, align: 'center' as const }, { header: tr('Nama', 'Name'), w: 16 }, ...dates.map((d) => ({ header: d, w: 3.4, align: 'center' as const }))],
      rows: list.map((n, i) => [String(i + 1), n, ...dates.map(() => '')]),
      rowHeight: 20,
      landscape: count > 8,
    }
  }, [mode, style, extra, start, count, skipWeekend, days, groups, names, saved, paper, blank])

  async function pickLogo(file: File | undefined) {
    if (!file) return
    try {
      const img = await decodeImage(file)
      try {
        const k = Math.min(1, 300 / Math.max(img.width, img.height))
        const c = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
        c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
        set('logo', c.toDataURL('image/png'))
      } finally {
        img.close()
      }
    } catch {
      setError(t('Logo tidak bisa dibaca.', 'The logo could not be read.'))
    }
  }

  async function save(kind: 'pdf' | 'xlsx') {
    setError('')
    if (!names.length && !(mode === 'hadir' && blank)) return setError(t('Isi daftar nama dulu.', 'Enter the names first.'))
    setBusy(kind)
    try {
      const name = (table.title || 'daftar').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'daftar'
      downloadBlob(kind === 'pdf' ? await tablePdf(table) : await tableXlsx(table), `${name}.${kind}`)
    } catch {
      setError(t('File gagal dibuat. Coba lagi.', 'The file could not be made. Try again.'))
    } finally {
      setBusy(null)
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
      <Segmented
        label={t('Buat', 'Make')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'hadir', label: t('Daftar hadir', 'Attendance list') },
          { value: 'piket', label: t('Jadwal piket', 'Duty roster') },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {field(
            t(`Daftar nama, satu per baris (${names.length})`, `Names, one per line (${names.length})`),
            <textarea rows={8} value={saved.names} onChange={(e) => set('names', e.target.value)} placeholder={'Ani\nBudi\nCitra'} className={inputCls} />,
          )}
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <FileSpreadsheet className="size-4" />
            {t('Buka CSV (kolom pertama = nama)', 'Open a CSV (first column = names)')}
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) set('names', parseNames(await f.text()).join('\n'))
            }} />
          </label>
          {field(t('Judul', 'Title'), <input value={saved.title} onChange={(e) => set('title', e.target.value)} placeholder={mode === 'piket' ? t('Jadwal Piket Kelas 7A', 'Class 7A Duty Roster') : t('Daftar Hadir Rapat RT', 'Neighbourhood Meeting Attendance')} className={inputCls} />)}
          {field(t('Keterangan (acara, tanggal, tempat)', 'Details (event, date, place)'), <textarea rows={2} value={saved.subtitle} onChange={(e) => set('subtitle', e.target.value)} className={inputCls} />)}
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1 text-xs font-medium text-muted-foreground">
              Logo
              <div className="flex items-center gap-2">
                <label className="grid size-14 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed bg-background">
                  {saved.logo ? <img src={saved.logo} alt="" className="max-h-full max-w-full object-contain" /> : <ImagePlus className="size-5" />}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => (void pickLogo(e.target.files?.[0]), (e.target.value = ''))} />
                </label>
                {saved.logo && (
                  <Button variant="ghost" size="icon" aria-label="×" onClick={() => set('logo', undefined)}>
                    <X />
                  </Button>
                )}
              </div>
            </div>
            <div className="min-w-48 flex-1">{field(t('Penanda tangan (opsional)', 'Signed by (optional)'), <input value={saved.signer} onChange={(e) => set('signer', e.target.value)} className={inputCls} />)}</div>
          </div>
        </div>

        <div className="space-y-4">
          {mode === 'hadir' ? (
            <>
              <Segmented
                label={t('Bentuk', 'Layout')}
                value={style}
                onChange={setStyle}
                options={[
                  { value: 'ttd', label: t('Tanda tangan (satu acara)', 'Signature (one event)') },
                  { value: 'tanggal', label: t('Kolom tanggal', 'Date columns') },
                ]}
              />
              {style === 'ttd' ? (
                field(t('Kolom tambahan (kosongkan bila tidak perlu)', 'Extra column (leave empty for none)'), <input value={extra} onChange={(e) => setExtra(e.target.value)} className={inputCls} />)
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {field(t('Mulai tanggal', 'Start date'), <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} />)}
                  {field(t('Jumlah kolom', 'Columns'), <input type="number" min={1} max={31} value={count} onChange={(e) => setCount(Math.min(31, Math.max(1, Number(e.target.value) || 1)))} className={inputCls} />)}
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={skipWeekend} onChange={(e) => setSkipWeekend(e.target.checked)} className="accent-[var(--brand-2)]" />
                    {t('Lewati Sabtu & Minggu', 'Skip weekends')}
                  </label>
                </div>
              )}
              {field(t('Baris kosong tambahan', 'Extra blank rows'), <input type="number" min={0} max={50} value={blank} onChange={(e) => setBlank(Math.min(50, Math.max(0, Number(e.target.value) || 0)))} className={inputCls} />)}
            </>
          ) : (
            <>
              <Segmented
                label={t('Hari', 'Days')}
                value={days}
                onChange={setDays}
                options={[
                  { value: 5, label: t('Senin–Jumat', 'Mon–Fri') },
                  { value: 6, label: t('Senin–Sabtu', 'Mon–Sat') },
                  { value: 7, label: t('Setiap hari', 'Every day') },
                ]}
              />
              <div className="flex flex-wrap items-center gap-3">
                <Segmented
                  label={t('Pembagian', 'Split')}
                  value={perDayRandom ? 'acak' : 'urut'}
                  onChange={(v) => setPerDayRandom(v === 'acak')}
                  options={[
                    { value: 'urut', label: t('Rata, urut', 'Even, in order') },
                    { value: 'acak', label: t('Rata, acak', 'Even, random') },
                  ]}
                />
                {perDayRandom && (
                  <Button variant="outline" size="sm" className="self-end" onClick={() => setSeed((s) => s + 1)}>
                    <Shuffle />
                    {t('Acak ulang', 'Shuffle again')}
                  </Button>
                )}
              </div>
            </>
          )}
          <Segmented
            label={t('Kertas', 'Paper')}
            value={paper}
            onChange={setPaper}
            options={[
              { value: 'a4', label: 'A4' },
              { value: 'f4', label: 'F4' },
              { value: 'letter', label: 'Letter' },
            ]}
          />
          <Preview table={table} />
        </div>
      </div>

      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap gap-2 rounded-2xl border bg-card p-4">
        <Button onClick={() => void save('pdf')} disabled={!!busy}>
          {busy === 'pdf' ? <Loader2 className="animate-spin" /> : <FileDown />}
          {t('Unduh PDF', 'Download PDF')}
        </Button>
        <Button variant="outline" onClick={() => void save('xlsx')} disabled={!!busy}>
          {busy === 'xlsx' ? <Loader2 className="animate-spin" /> : <FileSpreadsheet />}
          {t('Unduh Excel', 'Download Excel')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('Nama dan judul tersimpan di browser ini saja, tidak dikirim ke mana pun.', 'Names and title stay in this browser only; nothing is sent anywhere.')}</p>
    </div>
  )
}

function Preview({ table }: { table: Table }) {
  const t = useT()
  const shown = table.rows.slice(0, 12)
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{t('Pratinjau', 'Preview')}</p>
      <div className="overflow-x-auto rounded-xl border bg-background">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-muted/60">
              {table.columns.map((c, i) => (
                <th key={i} className="whitespace-nowrap border-b px-2 py-1.5 text-center font-medium">
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i} className="border-b last:border-0">
                {r.map((c, j) => (
                  <td key={j} className={`whitespace-nowrap px-2 py-1.5 ${table.columns[j].align === 'center' ? 'text-center' : ''}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.rows.length > shown.length && <p className="text-xs text-muted-foreground">{t(`+${table.rows.length - shown.length} baris lagi`, `+${table.rows.length - shown.length} more rows`)}</p>}
    </div>
  )
}
