import { useMemo, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { DataStep, OutputBar, PreviewImg, RowPicker, usePdfPreview } from '@/components/tool/Bulk'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { fillTemplate, imageBytes, runBulk, type Sheet } from '@/lib/bulk'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { buildCards, photoKey, SIZES, type CardDesign, type Row, type SizeKey } from './card'

const inputCls =
  'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

const HEADERS = ['Nama', 'Jabatan', 'Departemen', 'ID', 'Foto']
const EXAMPLE = [
  ['Budi Santoso', 'Staf Admin', 'Keuangan', 'EMP-1001', 'budi.jpg'],
  ['Siti Aminah', 'Kasir', 'Toko Cabang 1', 'EMP-1002', 'siti.jpg'],
]

const pick = (headers: string[], names: string[]) => headers.find((h) => names.includes(h.toLowerCase())) ?? ''

function ColSelect({ label, value, onChange, headers }: { label: string; value: string; onChange: (v: string) => void; headers: string[] }) {
  const t = useT()
  return (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        <option value="">{t('— kosong —', '— none —')}</option>
        {headers.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function IdCard() {
  const t = useT()
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [photos, setPhotos] = useState<Map<string, File>>(new Map())
  const [d, setD] = useState<CardDesign>({
    size: 'cr80',
    portrait: false,
    org: '',
    tagline: '',
    accent: '#b6f23a',
    logo: null,
    cName: 'Nama',
    cLine2: 'Jabatan',
    cLine3: 'Departemen',
    cPhoto: 'Foto',
    cCode: 'ID',
    codeKind: 'qr',
    backText: '',
    sides: 'both',
    layout: 'sheet',
  })
  const [out, setOut] = useState<'zip' | 'one'>('one')
  const [row, setRow] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')

  const headers = sheet?.headers ?? HEADERS
  const rows: Row[] = sheet?.rows ?? []
  const sample: Row = Object.fromEntries(HEADERS.map((h, i) => [h, EXAMPLE[0][i]]))
  const current = rows[Math.min(row, rows.length - 1)] ?? sample
  const design: CardDesign = { ...d, org: d.org || t('Nama Organisasi', 'Organisation') }
  const set = (p: Partial<CardDesign>) => setD((x) => ({ ...x, ...p }))

  // A preview shows one card on a card-sized page, whatever the output layout.
  const preview = usePdfPreview(() => buildCards({ ...design, layout: 'single', sides: 'both' }, [current], photos), [d, current, photos])
  const missing = useMemo(
    () => (d.cPhoto ? rows.filter((r) => !photos.has(photoKey(r[d.cPhoto] ?? ''))).length : 0),
    [rows, photos, d.cPhoto],
  )

  function onSheet(s: Sheet) {
    setSheet(s)
    setRow(0)
    setD((x) => ({
      ...x,
      cName: pick(s.headers, ['nama', 'name']) || s.headers[0],
      cLine2: pick(s.headers, ['jabatan', 'posisi', 'position', 'title', 'kelas']),
      cLine3: pick(s.headers, ['departemen', 'divisi', 'unit', 'department', 'perusahaan', 'company']),
      cPhoto: pick(s.headers, ['foto', 'photo', 'gambar', 'file foto']),
      cCode: pick(s.headers, ['id', 'nik', 'nip', 'nis', 'kode', 'code', 'no anggota']),
    }))
  }

  function addPhotos(files: File[]) {
    setPhotos((m) => {
      const n = new Map(m)
      for (const f of files) n.set(photoKey(f.name), f)
      return n
    })
  }

  async function run() {
    setBusy(true)
    setError('')
    try {
      const { blob, fileName } = await runBulk({
        rows,
        build: (r) => buildCards(design, r, photos),
        name: (r) => fillTemplate(`{{${d.cName}}}`, r),
        mode: out,
        oneName: 'kartu',
        onProgress: (x, n) => setProgress(`${x}/${n}`),
      })
      downloadBlob(blob, fileName)
    } catch {
      setError(t('Gagal membuat kartu. Cek logo dan data.', 'Could not build the cards. Check the logo and data.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">{t('1. Data & foto', '1. Data & photos')}</h2>
        <DataStep sheet={sheet} onSheet={onSheet} templateHeaders={HEADERS} templateExample={EXAMPLE} templateName="templat-kartu" />
        <FileDrop
          accept="image/*"
          multiple
          label={t('Tarik foto orang di sini (nama file = isi kolom Foto)', 'Drop the people’s photos here (file name = the Photo column)')}
          onFiles={addPhotos}
        />
        <p className="text-xs text-muted-foreground">
          {t(`${photos.size} foto dipilih.`, `${photos.size} photos picked.`)}{' '}
          {sheet && d.cPhoto && missing > 0 && (
            <span className="text-destructive">{t(`${missing} baris belum ada fotonya (kartu tetap dibuat tanpa foto).`, `${missing} rows have no photo yet (the card is still made without one).`)}</span>
          )}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">{t('2. Kartu', '2. Card')}</h2>
          <div className="flex flex-wrap gap-3">
            <Segmented label={t('Ukuran', 'Size')} value={d.size} onChange={(size: SizeKey) => set({ size })} options={(Object.keys(SIZES) as SizeKey[]).map((k) => ({ value: k, label: t(SIZES[k].id, SIZES[k].en) }))} />
            <Segmented label={t('Arah', 'Orientation')} value={d.portrait ? 'p' : 'l'} onChange={(v) => set({ portrait: v === 'p' })} options={[{ value: 'l', label: t('Mendatar', 'Landscape') }, { value: 'p', label: t('Tegak', 'Portrait') }]} />
          </div>
          <input value={d.org} onChange={(e) => set({ org: e.target.value })} placeholder={t('Nama organisasi / perusahaan', 'Organisation / company')} className={inputCls} />
          <input value={d.backText} onChange={(e) => set({ backText: e.target.value })} placeholder={t('Teks sisi belakang (alamat, aturan)', 'Back-side text (address, rules)')} className={inputCls} />
          <div className="flex flex-wrap items-center gap-3">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Warna utama', 'Main color')}
              <input type="color" value={d.accent} onChange={(e) => set({ accent: e.target.value })} className="block h-9 w-16 rounded-xl border bg-background" />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
              <ImagePlus className="size-4" /> {d.logo ? t('Ganti logo', 'Change logo') : 'Logo'}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (!f) return
                  try {
                    set({ logo: await imageBytes(f, { max: 300 }) })
                  } catch {
                    setError(t('Logo tidak bisa dibaca.', 'The logo could not be read.'))
                  }
                }}
              />
            </label>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <ColSelect label={t('Kolom nama (tebal)', 'Name column (bold)')} value={d.cName} onChange={(cName) => set({ cName })} headers={headers} />
            <ColSelect label={t('Kolom baris 2', 'Line 2 column')} value={d.cLine2} onChange={(cLine2) => set({ cLine2 })} headers={headers} />
            <ColSelect label={t('Kolom baris 3', 'Line 3 column')} value={d.cLine3} onChange={(cLine3) => set({ cLine3 })} headers={headers} />
            <ColSelect label={t('Kolom nama file foto', 'Photo file-name column')} value={d.cPhoto} onChange={(cPhoto) => set({ cPhoto })} headers={headers} />
            <ColSelect label={t('Kolom isi QR / barcode', 'QR / barcode column')} value={d.cCode} onChange={(cCode) => set({ cCode })} headers={headers} />
            <Segmented label={t('Jenis kode', 'Code type')} value={d.codeKind} onChange={(codeKind) => set({ codeKind })} options={[{ value: 'qr', label: 'QR' }, { value: 'barcode', label: 'Barcode' }]} />
          </div>
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">{t('Pratinjau (depan lalu belakang: halaman 1)', 'Preview (front)')}</h2>
          <PreviewImg src={preview.src} busy={preview.busy} alt={t('Pratinjau kartu', 'Card preview')} rowControls={<RowPicker index={row} count={rows.length} onChange={setRow} />} />
          {!sheet && <p className="text-xs text-muted-foreground">{t('Memakai contoh data sampai file dipilih.', 'Sample data is shown until a file is picked.')}</p>}
          {preview.error && <ErrorNote message={preview.error} />}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t('3. Cetak', '3. Print')}</h2>
        <div className="flex flex-wrap gap-3">
          <Segmented label={t('Susunan', 'Layout')} value={d.layout} onChange={(layout) => set({ layout })} options={[{ value: 'sheet', label: t('A4 + garis potong', 'A4 + crop marks') }, { value: 'single', label: t('Satu kartu per halaman', 'One card per page') }]} />
          <Segmented label={t('Sisi', 'Sides')} value={d.sides} onChange={(sides) => set({ sides })} options={[{ value: 'both', label: t('Depan & belakang', 'Front & back') }, { value: 'front', label: t('Depan saja', 'Front only') }]} />
        </div>
        <OutputBar mode={out} onMode={setOut} count={rows.length} busy={busy} progress={progress} onRun={run} />
        {d.layout === 'sheet' && d.sides === 'both' && (
          <p className="text-xs text-muted-foreground">{t('Halaman belakang dicerminkan: cetak bolak-balik dengan opsi “flip on long edge”.', 'Back pages are mirrored: print double-sided with “flip on long edge”.')}</p>
        )}
        {error && <ErrorNote message={error} />}
        <p className="text-xs text-muted-foreground">{t('Semua diproses di perangkatmu; foto tidak diunggah.', 'Everything is processed on your device; photos are not uploaded.')}</p>
      </section>
    </div>
  )
}
