import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Download, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { readExif } from '../strip-exif/exif'
import { createZip } from '../zip/zip'
import { parseExifDate, renameAll, type RenameOptions } from './rename'

interface Item {
  file: File
  taken?: number
}

const TOKENS = ['{n}', '{name}', '{date}', '{time}', '{photo}', '{photo-time}']

async function photoDate(file: File): Promise<number | undefined> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) return undefined
  try {
    const bytes = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer())
    const f = readExif(bytes).fields.find((x) => x.label[1] === 'Date taken')
    return parseExifDate(f?.value)
  } catch {
    return undefined
  }
}

export default function BatchRename() {
  const t = useT()
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [opts, setOpts] = useState<RenameOptions>({ pattern: 'Foto-{n}', start: 1, step: 1, pad: 3, keepExt: true, caseMode: 'keep' })
  const set = (p: Partial<RenameOptions>) => setOpts((o) => ({ ...o, ...p }))

  async function add(files: File[]) {
    setError('')
    setBusy(true)
    const next: Item[] = []
    for (const file of files) next.push({ file, taken: await photoDate(file) })
    setItems((cur) => [...cur, ...next])
    setBusy(false)
  }

  const names = useMemo(
    () => renameAll(items.map((i) => ({ name: i.file.name, modified: i.file.lastModified, taken: i.taken })), opts),
    [items, opts],
  )

  // Paste order = folder order when picking a folder; keep it as given.
  useEffect(() => {
    if (!items.length) setError('')
  }, [items.length])

  async function save() {
    setBusy(true)
    setError('')
    try {
      const renamed = items.map((it, i) => new File([it.file], names[i], { lastModified: it.file.lastModified }))
      const blob = await createZip(renamed, 'store')
      downloadBlob(blob, 'renamed.zip')
    } catch {
      setError(t('Gagal membuat ZIP. Coba dengan lebih sedikit file.', 'Could not build the ZIP. Try fewer files.'))
    } finally {
      setBusy(false)
    }
  }

  const noPhotoDate = items.length > 0 && /\{photo/i.test(opts.pattern) && items.some((i) => i.taken === undefined)

  return (
    <div className="space-y-5">
      <FileDrop
        accept="*/*"
        multiple
        label={t('Tarik banyak file ke sini', 'Drop many files here')}
        busyLabel={busy ? t('Membaca…', 'Reading…') : undefined}
        onFiles={add}
      />
      {error && <ErrorNote message={error} />}

      {items.length > 0 && (
        <>
          <div className="space-y-4 rounded-xl border bg-card p-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">{t('Pola nama (tanpa ekstensi)', 'Name pattern (without extension)')}</span>
              <input
                value={opts.pattern}
                onChange={(e) => set({ pattern: e.target.value })}
                className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-2"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TOKENS.map((k) => (
                <button key={k} type="button" onClick={() => set({ pattern: opts.pattern + k })} className="rounded-md border px-2 py-1 font-mono text-xs hover:bg-accent">
                  {k}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {t(
                '{n} nomor urut · {name} nama asli · {date}/{time} tanggal/jam file · {photo} tanggal foto dari EXIF (kalau tidak ada, tanggal file)',
                '{n} running number · {name} original name · {date}/{time} file date/time · {photo} photo date from EXIF (file date if none)',
              )}
            </p>
            <div className="flex flex-wrap items-end gap-4">
              <Num label={t('Mulai dari', 'Start at')} value={opts.start} min={0} onChange={(v) => set({ start: v })} />
              <Num label={t('Loncat', 'Step')} value={opts.step} min={1} onChange={(v) => set({ step: v })} />
              <Num label={t('Jumlah digit', 'Digits')} value={opts.pad} min={1} max={8} onChange={(v) => set({ pad: v })} />
              <Segmented
                label={t('Huruf', 'Case')}
                value={opts.caseMode}
                options={[
                  { value: 'keep', label: t('Apa adanya', 'As is') },
                  { value: 'lower', label: 'abc' },
                  { value: 'upper', label: 'ABC' },
                ]}
                onChange={(v) => set({ caseMode: v })}
              />
              <label className="flex items-center gap-2 pb-2 text-sm">
                <input type="checkbox" checked={opts.keepExt} onChange={(e) => set({ keepExt: e.target.checked })} />
                {t('Pertahankan ekstensi', 'Keep extension')}
              </label>
            </div>
          </div>

          {noPhotoDate && (
            <p className="text-xs text-muted-foreground">
              {t('Sebagian file tidak punya tanggal foto; tanggal file dipakai untuk file itu.', 'Some files have no photo date; their file date is used instead.')}
            </p>
          )}

          <ul className="max-h-96 divide-y overflow-auto rounded-xl border text-sm">
            {items.map((it, i) => (
              <li key={i} className="flex items-center gap-2 px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{it.file.name}</span>
                <ArrowRight className="size-3.5 shrink-0" />
                <span className="min-w-0 flex-1 truncate font-medium">{names[i]}</span>
                <button
                  type="button"
                  aria-label={t('Buang', 'Remove')}
                  onClick={() => setItems((c) => c.filter((_, j) => j !== i))}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Download />} {t('Unduh ZIP', 'Download ZIP')} ({items.length})
            </Button>
            <Button variant="outline" onClick={() => setItems([])}>
              {t('Kosongkan', 'Clear')}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t('Nama file di perangkatmu tidak diubah; hasilnya ZIP berisi salinan dengan nama baru.', 'Files on your device are not renamed; you get a ZIP with copies under the new names.')}
          </p>
        </>
      )}
    </div>
  )
}

function Num({ label, value, min, max, onChange }: { label: string; value: number; min: number; max?: number; onChange: (v: number) => void }) {
  return (
    <label className="space-y-1.5">
      <span className="block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const v = Math.floor(Number(e.target.value))
          if (Number.isFinite(v)) onChange(Math.min(max ?? 1e9, Math.max(min, v)))
        }}
        className="w-24 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-2"
      />
    </label>
  )
}
