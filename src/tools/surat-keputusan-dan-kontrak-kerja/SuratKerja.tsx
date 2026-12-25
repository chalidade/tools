import { useState } from 'react'
import { FileDown, Printer } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { docxBlob, printBlocks } from '@/lib/simple-doc'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { build, type Data, type Kind } from './templates'

const KINDS: { value: Kind; label: [string, string] }[] = [
  { value: 'pkwt', label: ['PKWT (kontrak)', 'Fixed-term (PKWT)'] },
  { value: 'pkwtt', label: ['PKWTT (tetap)', 'Permanent (PKWTT)'] },
  { value: 'sk', label: ['SK pengangkatan', 'Appointment decree'] },
  { value: 'sp', label: ['Surat peringatan', 'Warning letter'] },
]

export default function SuratKerja() {
  const t = useT()
  const [d, setD] = useSaved<Data>('surat-keputusan-dan-kontrak-kerja', () => ({
    kind: 'pkwt', number: '001/HRD/PKWT/I/2027', place: 'Jakarta', date: todayIso(), company: 'PT Contoh Sejahtera', companyAddress: '', signer: '', signerTitle: 'HRD Manager',
    name: '', idNo: '', birth: '', address: '', position: '', department: '', start: todayIso(), end: '', salary: 5000000, allowance: 'tunjangan transport Rp500.000 per bulan', hours: '8 jam sehari, 40 jam seminggu, Senin–Jumat', probation: 3, spLevel: 1, violation: '', previous: '',
  }))
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof Data>(k: K) => (v: Data[K]) => setD({ ...d, [k]: v })
  const s = (k: 'number' | 'place' | 'company' | 'companyAddress' | 'signer' | 'signerTitle' | 'name' | 'idNo' | 'birth' | 'address' | 'position' | 'department' | 'allowance' | 'hours' | 'violation' | 'previous', label: string, cls = '') => <Field label={label} numeric={false} value={d[k]} onChange={set(k)} className={cls} />
  const date = (k: 'date' | 'start' | 'end', label: string) => <label className="space-y-1 text-xs font-medium text-muted-foreground">{label}<input type="date" className={inputCls} value={d[k]} onChange={(e) => set(k)(e.target.value)} /></label>
  const title = KINDS.find((x) => x.value === d.kind)!.label[0]
  const fileName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${(d.name || 'karyawan').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  const word = async () => {
    setBusy(true)
    try {
      downloadBlob(await docxBlob(build(d)), `${fileName}.docx`)
    } finally {
      setBusy(false)
    }
  }
  const monthsLong = d.kind === 'pkwt' && d.start && d.end ? (new Date(`${d.end}T12:00:00`).getTime() - new Date(`${d.start}T12:00:00`).getTime()) / (30.44 * 86400000) : 0

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis dokumen', 'Document')} value={d.kind} onChange={set('kind')} options={KINDS.map((k) => ({ value: k.value, label: t(...k.label) }))} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {s('number', t('Nomor dokumen', 'Document no.'))}
        {s('place', t('Tempat', 'Place'))}
        {date('date', t('Tanggal dokumen', 'Date'))}
        {s('company', t('Nama perusahaan', 'Company'))}
        {s('signer', t('Penanda tangan perusahaan', 'Signed by'))}
        {s('signerTitle', t('Jabatan penanda tangan', 'Signer title'))}
        {d.kind !== 'sp' && d.kind !== 'sk' && s('companyAddress', t('Alamat perusahaan', 'Company address'), 'col-span-2 sm:col-span-3')}
      </div>
      <p className="text-sm font-medium">{t('Karyawan', 'Employee')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {s('name', t('Nama', 'Name'))}
        {d.kind !== 'sp' && s('idNo', 'NIK')}
        {(d.kind === 'pkwt' || d.kind === 'pkwtt') && s('birth', t('Tempat, tanggal lahir', 'Place & date of birth'))}
        {(d.kind === 'pkwt' || d.kind === 'pkwtt') && s('address', t('Alamat', 'Address'))}
        {s('position', t('Jabatan', 'Position'))}
        {s('department', t('Bagian/departemen', 'Department'))}
        {d.kind !== 'sp' && date('start', t('Mulai bekerja/berlaku', 'Start date'))}
        {d.kind === 'pkwt' && date('end', t('Berakhir', 'End date'))}
        {d.kind !== 'sp' && <Field label={t('Upah pokok per bulan', 'Base pay per month')} value={String(d.salary)} onChange={(v) => set('salary')(num(v))} />}
        {d.kind === 'pkwtt' && <Field label={t('Masa percobaan (bulan, maks. 3)', 'Probation (months, max 3)')} value={String(d.probation)} onChange={(v) => set('probation')(Math.min(3, Math.round(num(v))))} />}
        {d.kind !== 'sp' && s('allowance', t('Tunjangan', 'Allowances'), 'col-span-2')}
        {(d.kind === 'pkwt' || d.kind === 'pkwtt') && s('hours', t('Waktu kerja', 'Working hours'), 'col-span-2 sm:col-span-3')}
      </div>
      {monthsLong > 60 && <p className="text-sm text-red-500">{t('Jangka waktu PKWT melebihi 5 tahun (batas PP 35/2021).', 'The fixed term exceeds 5 years (the PP 35/2021 limit).')}</p>}
      {d.kind === 'sp' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Segmented label={t('Tingkat', 'Level')} value={d.spLevel} onChange={set('spLevel')} options={[{ value: 1, label: 'SP-1' }, { value: 2, label: 'SP-2' }, { value: 3, label: 'SP-3' }]} />
          {s('violation', t('Pelanggaran', 'Violation'), 'col-span-2')}
          {s('previous', t('Peringatan sebelumnya (opsional)', 'Earlier warnings (optional)'), 'col-span-2 sm:col-span-3')}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={word} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><FileDown className="size-4" />Word (.docx)</button>
        <button type="button" onClick={() => printBlocks(title, build(d))} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
      </div>
      <Note>{t('Draf disusun mengikuti garis besar UU Ketenagakerjaan (diubah UU 6/2023) dan PP 35/2021. Sesuaikan dengan peraturan perusahaan atau PKB, lalu periksakan ke bagian hukum sebelum ditandatangani. Data tersimpan di perangkat ini.', 'Drafts follow the outline of the Manpower Law (amended by UU 6/2023) and PP 35/2021. Adapt them to your company rules or collective agreement and have them checked before signing. Data stays on this device.')}</Note>
    </div>
  )
}
