import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { DataStep, OutputBar, PreviewImg, RowPicker, usePdfPreview } from '@/components/tool/Bulk'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { fileSafe, imageBytes, runBulk, type Sheet } from '@/lib/bulk'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { autoMap, buildSlips, computeSlip, FIELDS, type Company, type Mapping, type Row } from './slip'

const inputCls =
  'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

const HEADERS = ['Nama', 'NIK', 'Jabatan', 'Gaji Pokok', 'Tunjangan Tetap', 'Tunjangan Lain', 'Lembur', 'Bonus', 'Potongan Lain', 'Status', 'Tanggungan', 'BPJS', 'PPh 21', 'Password']
const EXAMPLE = [
  ['Budi Santoso', '1001', 'Staf Admin', '6000000', '1000000', '500000', '250000', '0', '100000', 'K', '1', 'ya', '', '17081990'],
  ['Siti Aminah', '1002', 'Kasir', '4500000', '500000', '300000', '0', '200000', '0', 'TK', '0', 'ya', '', '02051995'],
]

const month = () => new Date().toLocaleDateString(tr('id-ID', 'en-US'), { month: 'long', year: 'numeric' })

export default function SlipGaji() {
  const t = useT()
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [map, setMap] = useState<Mapping>(() => autoMap(HEADERS))
  const [co, setCo] = useState<Omit<Company, 'lang'>>({ name: '', address: '', period: month(), place: '', signer: '', signerTitle: '', logo: null })
  const [lang, setLang] = useState<'id' | 'en'>('id')
  const [out, setOut] = useState<'zip' | 'one'>('zip')
  const [row, setRow] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')

  const rows: Row[] = sheet?.rows ?? []
  const sample: Row = Object.fromEntries(HEADERS.map((h, i) => [h, EXAMPLE[0][i]]))
  const current = rows[Math.min(row, rows.length - 1)] ?? sample
  const company: Company = { ...co, name: co.name || t('Nama Perusahaan', 'Company name'), lang }
  const labels = { base: t('Gaji pokok', 'Base salary'), fixed: t('Tunjangan tetap', 'Fixed allowance'), other: t('Tunjangan lain', 'Other allowance'), overtime: t('Lembur', 'Overtime'), bonus: 'Bonus', kes: t('BPJS Kesehatan (1%)', 'BPJS Health (1%)'), jht: t('BPJS JHT (2%)', 'BPJS JHT (2%)'), jp: t('BPJS JP (1%)', 'BPJS JP (1%)'), pph: 'PPh 21', deduct: t('Potongan lain', 'Other deductions') }
  const mk = (rs: Row[]) => buildSlips(rs.map((r) => computeSlip(r, map, labels)), company)

  const preview = usePdfPreview(() => mk([current]), [current, map, co, lang])

  function onSheet(s: Sheet) {
    setSheet(s)
    setMap(autoMap(s.headers))
    setRow(0)
  }

  async function run() {
    setBusy(true)
    setError('')
    try {
      const { protectPdf } = await import('@/tools/protect-pdf/protect')
      const { blob, fileName } = await runBulk({
        rows,
        build: async (rs) => {
          const bytes = await mk(rs)
          const pw = rs.length === 1 && out === 'zip' && map.password ? (rs[0][map.password] ?? '').trim() : ''
          return pw ? protectPdf(bytes, pw, { print: true, copy: true, modify: false } as never) : bytes
        },
        name: (r) => `slip-${fileSafe(r[map.name] ?? '')}`,
        mode: out,
        oneName: `slip-gaji-${co.period}`,
        onProgress: (d, n) => setProgress(`${d}/${n}`),
      })
      downloadBlob(blob, fileName)
    } catch {
      setError(t('Gagal membuat slip. Cek isian data dan logo.', 'Could not build the slips. Check the data and the logo.'))
    } finally {
      setBusy(false)
    }
  }

  const f = (k: keyof typeof co) => (v: string) => setCo((c) => ({ ...c, [k]: v }))
  const headers = sheet?.headers ?? HEADERS

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">{t('1. Data gaji', '1. Pay data')}</h2>
        <DataStep sheet={sheet} onSheet={onSheet} templateHeaders={HEADERS} templateExample={EXAMPLE} templateName="templat-slip-gaji" />
        <details className="rounded-xl border p-3 text-sm">
          <summary className="cursor-pointer font-medium">{t('Pasangkan kolom', 'Match columns')}</summary>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {FIELDS.map((fl) => (
              <label key={fl.key} className="block space-y-1 text-xs font-medium text-muted-foreground">
                {t(fl.id, fl.en)}
                <select value={map[fl.key]} onChange={(e) => setMap((m) => ({ ...m, [fl.key]: e.target.value }))} className={inputCls}>
                  <option value="">{t('— tidak dipakai —', '— not used —')}</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </details>
        <p className="text-xs text-muted-foreground">
          {t(
            'BPJS dan PPh 21 dihitung dengan rumus yang sama seperti Gaji Bersih (estimasi rata-rata tahunan). Isi kolom PPh 21 bila sudah punya angka dari akuntan.',
            'BPJS and PPh 21 use the same formulas as the Take-home Pay tool (an annualised estimate). Fill the PPh 21 column if your accountant gave you the figure.',
          )}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">{t('2. Perusahaan', '2. Company')}</h2>
          <input value={co.name} onChange={(e) => f('name')(e.target.value)} placeholder={t('Nama perusahaan', 'Company name')} className={inputCls} />
          <textarea rows={2} value={co.address} onChange={(e) => f('address')(e.target.value)} placeholder={t('Alamat', 'Address')} className={inputCls} />
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={co.period} onChange={(e) => f('period')(e.target.value)} placeholder={t('Periode, mis. Desember 2026', 'Period, e.g. December 2026')} className={inputCls} />
            <input value={co.place} onChange={(e) => f('place')(e.target.value)} placeholder={t('Kota, tanggal', 'City, date')} className={inputCls} />
            <input value={co.signer} onChange={(e) => f('signer')(e.target.value)} placeholder={t('Nama penandatangan', 'Signer name')} className={inputCls} />
            <input value={co.signerTitle} onChange={(e) => f('signerTitle')(e.target.value)} placeholder={t('Jabatan penandatangan', 'Signer title')} className={inputCls} />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 hover:bg-muted">
              <ImagePlus className="size-4" /> {co.logo ? t('Ganti logo', 'Change logo') : 'Logo'}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (!file) return
                  try {
                    setCo((c) => ({ ...c, logo: null }))
                    const r = await imageBytes(file, { max: 400 })
                    setCo((c) => ({ ...c, logo: r }))
                  } catch {
                    setError(t('Logo tidak bisa dibaca.', 'The logo could not be read.'))
                  }
                }}
              />
            </label>
            <select value={lang} onChange={(e) => setLang(e.target.value as 'id' | 'en')} className={inputCls + ' !w-auto'}>
              <option value="id">{t('Slip berbahasa Indonesia', 'Slip in Indonesian')}</option>
              <option value="en">{t('Slip berbahasa Inggris', 'Slip in English')}</option>
            </select>
          </div>
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">{t('Pratinjau', 'Preview')}</h2>
          <PreviewImg src={preview.src} busy={preview.busy} alt={t('Pratinjau slip gaji', 'Payslip preview')} rowControls={<RowPicker index={row} count={rows.length} onChange={setRow} />} />
          {!sheet && <p className="text-xs text-muted-foreground">{t('Memakai contoh data sampai file dipilih.', 'Sample data is shown until a file is picked.')}</p>}
          {preview.error && <ErrorNote message={preview.error} />}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t('3. Unduh', '3. Download')}</h2>
        <OutputBar mode={out} onMode={setOut} count={rows.length} busy={busy} progress={progress} onRun={run} />
        {map.password && out === 'zip' && (
          <p className="text-xs text-muted-foreground">{t('Slip yang kolom kata sandinya terisi dikunci AES-256 (qpdf) di perangkatmu.', 'Slips with a password in that column are locked with AES-256 (qpdf) on your device.')}</p>
        )}
        {map.password && out === 'one' && <p className="text-xs text-muted-foreground">{t('Kata sandi hanya berlaku pada mode ZIP.', 'Passwords apply to the ZIP mode only.')}</p>}
        {error && <ErrorNote message={error} />}
        <p className="text-xs text-muted-foreground">{t('Ini alat bantu hitung dan cetak, bukan pengganti perhitungan resmi. Semua diproses di perangkatmu.', 'This is a calculation and print helper, not an official computation. Everything is processed on your device.')}</p>
      </section>
    </div>
  )
}
