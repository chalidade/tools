import { useState } from 'react'
import { FileText, Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { docxBlob, printBlocks, type Block } from '@/lib/simple-doc'

// RT/RW letters: a general cover letter (surat pengantar) for the village
// office, and statements of domicile, of running a small business and of
// low income. The RT's details are remembered; the resident's are not.
// Letters are always in Indonesian, since that is what the office reads.

type Kind = 'pengantar' | 'domisili' | 'usaha' | 'sktm'
const KINDS: { value: Kind; label: [string, string]; title: string }[] = [
  { value: 'pengantar', label: ['Pengantar umum', 'General cover letter'], title: 'SURAT PENGANTAR' },
  { value: 'domisili', label: ['Keterangan domisili', 'Proof of address'], title: 'SURAT KETERANGAN DOMISILI' },
  { value: 'usaha', label: ['Keterangan usaha', 'Business statement'], title: 'SURAT KETERANGAN USAHA' },
  { value: 'sktm', label: ['Keterangan tidak mampu', 'Low-income statement'], title: 'SURAT KETERANGAN TIDAK MAMPU' },
]

interface Rt {
  rt: string
  rw: string
  kel: string
  kec: string
  kota: string
  ketuaRt: string
  ketuaRw: string
  counter: string
}
const blankRt: Rt = { rt: '001', rw: '005', kel: '', kec: '', kota: '', ketuaRt: '', ketuaRw: '', counter: '1' }
const blankWarga = { nama: '', nik: '', ttl: '', jk: 'Laki-laki', agama: 'Islam', status: 'Kawin', kerja: '', alamat: '', keperluan: '', usaha: '', jenisUsaha: '', alamatUsaha: '', sejak: '', tanggungan: '', penghasilan: '' }

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const ID_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const longDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${ID_MONTHS[m - 1]} ${y}`
}

function letterBlocks(kind: Kind, rt: Rt, w: typeof blankWarga, date: string, no: string): Block[] {
  const k = KINDS.find((x) => x.value === kind)!
  const place = `RT ${rt.rt} / RW ${rt.rw}, Kelurahan/Desa ${rt.kel || '…'}, Kecamatan ${rt.kec || '…'}, ${rt.kota || '…'}`
  const id: string[][] = [
    ['Nama', `: ${w.nama || '…'}`],
    ['NIK', `: ${w.nik || '…'}`],
    ['Tempat, tanggal lahir', `: ${w.ttl || '…'}`],
    ['Jenis kelamin', `: ${w.jk}`],
    ['Agama', `: ${w.agama}`],
    ['Status perkawinan', `: ${w.status}`],
    ['Pekerjaan', `: ${w.kerja || '…'}`],
    ['Alamat', `: ${w.alamat || '…'}`],
  ]
  const body: Block[] = []
  if (kind === 'pengantar') {
    body.push({ kind: 'p', text: `Orang tersebut adalah benar warga kami. Surat pengantar ini dibuat untuk mengurus keperluan: ${w.keperluan || '…'}. Mohon kepada pihak yang berwenang untuk dapat membantu seperlunya.` })
  } else if (kind === 'domisili') {
    body.push({ kind: 'p', text: `Orang tersebut benar bertempat tinggal di lingkungan ${place}. Surat keterangan ini dibuat untuk keperluan: ${w.keperluan || '…'}.` })
  } else if (kind === 'usaha') {
    body.push({ kind: 'p', text: 'Orang tersebut benar warga kami dan menjalankan usaha sebagai berikut:' })
    body.push({ kind: 'table', rows: [['Nama usaha', `: ${w.usaha || '…'}`], ['Jenis usaha', `: ${w.jenisUsaha || '…'}`], ['Alamat usaha', `: ${w.alamatUsaha || w.alamat || '…'}`], ['Berjalan sejak', `: ${w.sejak || '…'}`]], widths: [35, 65] })
    body.push({ kind: 'p', text: `Surat keterangan ini dibuat untuk keperluan: ${w.keperluan || '…'}.` })
  } else {
    body.push({ kind: 'p', text: `Sepengetahuan kami, orang tersebut termasuk keluarga kurang mampu${w.penghasilan ? `, dengan penghasilan keluarga sekitar ${w.penghasilan} per bulan` : ''}${w.tanggungan ? ` dan menanggung ${w.tanggungan} orang anggota keluarga` : ''}. Surat keterangan ini dibuat untuk keperluan: ${w.keperluan || '…'}.` })
  }
  return [
    { kind: 'title', text: `RUKUN TETANGGA ${rt.rt} RUKUN WARGA ${rt.rw}` },
    { kind: 'p', text: `Kelurahan/Desa ${rt.kel || '…'} · Kecamatan ${rt.kec || '…'} · ${rt.kota || '…'}` },
    { kind: 'h', text: k.title },
    { kind: 'p', text: `Nomor: ${no}` },
    { kind: 'p', text: `Yang bertanda tangan di bawah ini, Ketua RT ${rt.rt} RW ${rt.rw} Kelurahan/Desa ${rt.kel || '…'}, menerangkan bahwa:` },
    { kind: 'table', rows: id, widths: [35, 65] },
    ...body,
    { kind: 'p', text: 'Demikian surat ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.' },
    { kind: 'p', text: `${rt.kota || '…'}, ${longDate(date)}` },
    { kind: 'table', rows: [[`Mengetahui,\nKetua RW ${rt.rw}`, `Ketua RT ${rt.rt}`], ['\n\n\n', '\n\n\n'], [`( ${rt.ketuaRw || '....................'} )`, `( ${rt.ketuaRt || '....................'} )`]], widths: [50, 50] },
  ]
}

export default function SuratRt() {
  const t = useT()
  const [rt, setRt] = useSaved<Rt>('surat-pengantar-rt-rw', () => blankRt)
  const [kind, setKind] = useState<Kind>('pengantar')
  const [w, setW] = useState(blankWarga)
  const [date, setDate] = useState(todayIso())
  const [y, m] = date.split('-').map(Number)
  const no = `${String(Math.max(1, Number(rt.counter) || 1)).padStart(3, '0')}/RT${rt.rt}/RW${rt.rw}/${ROMAN[m - 1]}/${y}`
  const blocks = letterBlocks(kind, rt, w, date, no)
  const set = (k: keyof typeof blankWarga) => (v: string) => setW({ ...w, [k]: v })
  const bump = () => setRt({ ...rt, counter: String((Number(rt.counter) || 1) + 1) })
  const title = KINDS.find((x) => x.value === kind)!.title
  const word = async () => {
    downloadBlob(await docxBlob(blocks), `${title.toLowerCase().replace(/\s+/g, '-')}-${(w.nama || 'warga').toLowerCase().replace(/\s+/g, '-')}.docx`)
    bump()
  }
  const print = () => {
    printBlocks(title, blocks)
    bump()
  }
  const sel = (label: string, k: keyof typeof blankWarga, opts: string[]) => (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">{label}<select className={inputCls} value={w[k]} onChange={(e) => set(k)(e.target.value)}>{opts.map((o) => <option key={o}>{o}</option>)}</select></label>
  )

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis surat', 'Letter type')} value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k.value, label: t(k.label[0], k.label[1]) }))} />
      <details className="rounded-xl border p-3" open={!rt.kel}>
        <summary className="cursor-pointer text-sm font-medium">{t('Data RT/RW (disimpan di perangkat ini)', 'RT/RW details (kept on this device)')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="RT" numeric={false} value={rt.rt} onChange={(v) => setRt({ ...rt, rt: v })} />
          <Field label="RW" numeric={false} value={rt.rw} onChange={(v) => setRt({ ...rt, rw: v })} />
          <Field label={t('Kelurahan/Desa', 'Village')} numeric={false} value={rt.kel} onChange={(v) => setRt({ ...rt, kel: v })} />
          <Field label={t('Kecamatan', 'District')} numeric={false} value={rt.kec} onChange={(v) => setRt({ ...rt, kec: v })} />
          <Field label={t('Kota/Kabupaten', 'City/Regency')} numeric={false} value={rt.kota} onChange={(v) => setRt({ ...rt, kota: v })} />
          <Field label={t('Nama Ketua RT', 'RT head')} numeric={false} value={rt.ketuaRt} onChange={(v) => setRt({ ...rt, ketuaRt: v })} />
          <Field label={t('Nama Ketua RW', 'RW head')} numeric={false} value={rt.ketuaRw} onChange={(v) => setRt({ ...rt, ketuaRw: v })} />
          <Field label={t('Nomor urut berikutnya', 'Next number')} value={rt.counter} onChange={(v) => setRt({ ...rt, counter: v })} hint={t('naik otomatis setelah dicetak', 'goes up after printing')} />
        </div>
      </details>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t('Nama lengkap', 'Full name')} numeric={false} value={w.nama} onChange={set('nama')} />
        <Field label="NIK" numeric={false} value={w.nik} onChange={set('nik')} />
        <Field label={t('Tempat, tanggal lahir', 'Place, date of birth')} numeric={false} value={w.ttl} onChange={set('ttl')} placeholder="Bandung, 17 Agustus 1990" />
        <Field label={t('Pekerjaan', 'Occupation')} numeric={false} value={w.kerja} onChange={set('kerja')} />
        {sel(t('Jenis kelamin', 'Sex'), 'jk', ['Laki-laki', 'Perempuan'])}
        {sel(t('Agama', 'Religion'), 'agama', ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Kepercayaan terhadap Tuhan YME'])}
        {sel(t('Status perkawinan', 'Marital status'), 'status', ['Belum kawin', 'Kawin', 'Cerai hidup', 'Cerai mati'])}
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal surat', 'Letter date')}<input type="date" className={inputCls} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
        <div className="sm:col-span-2"><Field label={t('Alamat', 'Address')} numeric={false} value={w.alamat} onChange={set('alamat')} /></div>
        {kind === 'usaha' && (
          <>
            <Field label={t('Nama usaha', 'Business name')} numeric={false} value={w.usaha} onChange={set('usaha')} />
            <Field label={t('Jenis usaha', 'Type of business')} numeric={false} value={w.jenisUsaha} onChange={set('jenisUsaha')} placeholder={t('Warung makan', 'Food stall')} />
            <Field label={t('Alamat usaha (kosongkan bila sama)', 'Business address (blank if same)')} numeric={false} value={w.alamatUsaha} onChange={set('alamatUsaha')} />
            <Field label={t('Berjalan sejak', 'Running since')} numeric={false} value={w.sejak} onChange={set('sejak')} placeholder="2021" />
          </>
        )}
        {kind === 'sktm' && (
          <>
            <Field label={t('Penghasilan keluarga per bulan (opsional)', 'Monthly family income (optional)')} numeric={false} value={w.penghasilan} onChange={set('penghasilan')} placeholder="Rp1.500.000" />
            <Field label={t('Jumlah tanggungan (opsional)', 'Dependants (optional)')} numeric={false} value={w.tanggungan} onChange={set('tanggungan')} />
          </>
        )}
        <div className="sm:col-span-2"><Field label={t('Keperluan', 'Purpose')} numeric={false} value={w.keperluan} onChange={set('keperluan')} placeholder={kind === 'sktm' ? t('Pengajuan beasiswa', 'Scholarship application') : t('Mengurus KTP / SKCK', 'Applying for an ID card')} /></div>
      </div>
      <div className="rounded-xl border bg-muted/30 p-4 text-sm">
        <p className="text-xs text-muted-foreground">{t('Nomor surat', 'Letter number')}</p>
        <p className="font-mono">{no}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <button type="button" onClick={word} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><FileText className="size-4" />Word (.docx)</button>
      </div>
      <Note>{t('Format tiap kelurahan bisa berbeda; unduh versi Word bila perlu menyesuaikan. Data warga tidak disimpan; hanya data RT/RW yang diingat di perangkat ini.', 'Each village office may use its own format; download the Word version to adjust it. Resident details are not stored; only the RT/RW details are remembered on this device.')}</Note>
    </div>
  )
}
