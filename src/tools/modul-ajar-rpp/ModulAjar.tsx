import { useState } from 'react'
import { FileDown, Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { docxBlob, printBlocks, type Block } from '@/lib/simple-doc'
import { useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'

// Dimensions to tick. Profil Pelajar Pancasila (Kurikulum Merdeka, 2022) and
// the eight "dimensi profil lulusan" of Pembelajaran Mendalam
// (Kemendikdasmen, 2025).
const P5 = ['Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia', 'Berkebinekaan global', 'Bergotong royong', 'Mandiri', 'Bernalar kritis', 'Kreatif']
const PL = ['Keimanan dan ketakwaan terhadap Tuhan YME', 'Kewargaan', 'Penalaran kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi']

interface State {
  frame: 'pm' | 'km'
  author: string
  school: string
  phase: string
  subject: string
  topic: string
  time: string
  year: string
  cp: string
  tp: string
  dims: string[]
  meaning: string
  questions: string
  start: string
  core: string
  close: string
  assess: string
  media: string
  reflect: string
}

const blank = (): State => ({
  frame: 'pm',
  author: '',
  school: '',
  phase: 'Fase B / Kelas 4',
  subject: 'IPAS',
  topic: 'Siklus air',
  time: '2 × 35 menit',
  year: '2026/2027',
  cp: 'Peserta didik menyelidiki bagaimana hubungan saling ketergantungan antarkomponen biotik-abiotik dapat memengaruhi kestabilan suatu ekosistem di lingkungan sekitarnya.',
  tp: 'Menjelaskan tahapan siklus air\nMembuat model sederhana siklus air\nMenyebutkan upaya menjaga ketersediaan air bersih',
  dims: ['Penalaran kritis', 'Kolaborasi'],
  meaning: 'Air yang kita pakai setiap hari terus berputar di alam; menjaganya berarti menjaga kehidupan.',
  questions: 'Dari mana asal air hujan?\nMengapa sumur bisa kering saat kemarau?',
  start: 'Salam, doa, presensi.\nApersepsi: menunjukkan gelas berisi es yang berembun.\nMenyampaikan tujuan pembelajaran.',
  core: 'Peserta didik mengamati video siklus air.\nBerkelompok membuat model siklus air dari plastik dan air hangat.\nPresentasi hasil pengamatan tiap kelompok.',
  close: 'Menyimpulkan bersama.\nRefleksi: hal baru yang dipelajari hari ini.\nDoa penutup.',
  assess: 'Diagnostik: tanya jawab awal tentang hujan.\nFormatif: lembar pengamatan model dan presentasi.\nSumatif: 5 soal pilihan ganda dan 1 uraian.',
  media: 'Video siklus air, plastik bening, air hangat, es batu, buku siswa IPAS kelas 4.',
  reflect: 'Bagian mana yang paling sulit dipahami?\nApa yang akan kamu lakukan untuk menghemat air?',
})

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

export default function ModulAjar() {
  const t = useT()
  const [d, setD] = useSaved<State>('modul-ajar-rpp', blank)
  const [busy, setBusy] = useState(false)
  const dims = d.frame === 'pm' ? PL : P5
  const area = (key: keyof State, label: string, rows = 3, hint?: string) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <textarea value={d[key] as string} onChange={(e) => setD({ ...d, [key]: e.target.value })} rows={rows} className={inputCls + ' text-sm'} />
      {hint && <span className="block text-[11px] font-normal">{hint}</span>}
    </label>
  )

  const blocks = (): Block[] => [
    { kind: 'title', text: `MODUL AJAR ${d.subject.toUpperCase()}${d.topic ? ` — ${d.topic.toUpperCase()}` : ''}` },
    { kind: 'h', text: 'A. Informasi Umum' },
    {
      kind: 'table',
      widths: [1, 2],
      rows: [
        ['Penyusun', d.author],
        ['Satuan pendidikan', d.school],
        ['Fase / kelas', d.phase],
        ['Mata pelajaran', d.subject],
        ['Topik / materi', d.topic],
        ['Alokasi waktu', d.time],
        ['Tahun ajaran', d.year],
      ],
    },
    { kind: 'h', text: 'B. Capaian Pembelajaran' },
    { kind: 'p', text: d.cp },
    { kind: 'h', text: 'C. Tujuan Pembelajaran' },
    { kind: 'list', ordered: true, items: lines(d.tp) },
    { kind: 'h', text: d.frame === 'pm' ? 'D. Dimensi Profil Lulusan' : 'D. Profil Pelajar Pancasila' },
    { kind: 'list', items: d.dims.filter((x) => dims.includes(x)) },
    { kind: 'h', text: 'E. Pemahaman Bermakna' },
    { kind: 'p', text: d.meaning },
    { kind: 'h', text: 'F. Pertanyaan Pemantik' },
    { kind: 'list', items: lines(d.questions) },
    { kind: 'h', text: 'G. Kegiatan Pembelajaran' },
    { kind: 'p', text: d.frame === 'pm' ? 'Pendahuluan (memahami)' : 'Pendahuluan', bold: true },
    { kind: 'list', ordered: true, items: lines(d.start) },
    { kind: 'p', text: d.frame === 'pm' ? 'Inti (mengaplikasi)' : 'Inti', bold: true },
    { kind: 'list', ordered: true, items: lines(d.core) },
    { kind: 'p', text: d.frame === 'pm' ? 'Penutup (merefleksi)' : 'Penutup', bold: true },
    { kind: 'list', ordered: true, items: lines(d.close) },
    { kind: 'h', text: 'H. Asesmen' },
    { kind: 'list', items: lines(d.assess) },
    { kind: 'h', text: 'I. Media dan Sumber Belajar' },
    { kind: 'p', text: d.media },
    { kind: 'h', text: 'J. Refleksi Peserta Didik' },
    { kind: 'list', items: lines(d.reflect) },
    { kind: 'p', text: '\n\nMengetahui,\nKepala Sekolah\n\n\n\n(.................................)' },
  ]

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Kerangka', 'Framework')}
        value={d.frame}
        onChange={(v) => setD({ ...d, frame: v })}
        options={[
          { value: 'pm', label: t('Pembelajaran Mendalam (2025)', 'Deep Learning (2025)') },
          { value: 'km', label: t('Kurikulum Merdeka (P5)', 'Kurikulum Merdeka (P5)') },
        ]}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field numeric={false} label={t('Penyusun', 'Author')} value={d.author} onChange={(v) => setD({ ...d, author: v })} />
        <Field numeric={false} label={t('Sekolah', 'School')} value={d.school} onChange={(v) => setD({ ...d, school: v })} />
        <Field numeric={false} label={t('Fase / kelas', 'Phase / class')} value={d.phase} onChange={(v) => setD({ ...d, phase: v })} />
        <Field numeric={false} label={t('Mata pelajaran', 'Subject')} value={d.subject} onChange={(v) => setD({ ...d, subject: v })} />
        <Field numeric={false} label={t('Topik', 'Topic')} value={d.topic} onChange={(v) => setD({ ...d, topic: v })} />
        <Field numeric={false} label={t('Alokasi waktu', 'Time')} value={d.time} onChange={(v) => setD({ ...d, time: v })} />
        <Field numeric={false} label={t('Tahun ajaran', 'School year')} value={d.year} onChange={(v) => setD({ ...d, year: v })} />
      </div>
      {area('cp', t('Capaian Pembelajaran (CP)', 'Learning outcome (CP)'), 3, t('Salin dari dokumen CP resmi untuk fase dan mapelmu.', 'Copy from the official CP for your phase and subject.'))}
      {area('tp', t('Tujuan Pembelajaran (satu per baris)', 'Learning objectives (one per line)'))}
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{d.frame === 'pm' ? t('Dimensi profil lulusan', 'Graduate profile dimensions') : 'Profil Pelajar Pancasila'}</p>
        <div className="flex flex-wrap gap-1">
          {dims.map((x) => (
            <button key={x} type="button" aria-pressed={d.dims.includes(x)} onClick={() => setD({ ...d, dims: d.dims.includes(x) ? d.dims.filter((y) => y !== x) : [...d.dims, x] })} className={cn('rounded-lg border px-2 py-1 text-xs', d.dims.includes(x) ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted')}>
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {area('meaning', t('Pemahaman bermakna', 'Meaningful understanding'), 2)}
        {area('questions', t('Pertanyaan pemantik', 'Trigger questions'), 2)}
        {area('start', t('Kegiatan pendahuluan', 'Opening activities'), 4)}
        {area('core', t('Kegiatan inti', 'Core activities'), 4)}
        {area('close', t('Kegiatan penutup', 'Closing activities'), 3)}
        {area('assess', t('Asesmen', 'Assessment'), 3)}
        {area('media', t('Media & sumber belajar', 'Media & resources'), 2)}
        {area('reflect', t('Refleksi peserta didik', 'Student reflection'), 2)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              downloadBlob(await docxBlob(blocks()), `modul-ajar-${(d.topic || d.subject).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.docx`)
            } finally {
              setBusy(false)
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          <FileDown className="size-4" /> Word (DOCX)
        </button>
        <button type="button" onClick={() => printBlocks(`Modul Ajar ${d.topic}`, blocks())} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted">
          <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
        </button>
        <button type="button" onClick={() => window.confirm(t('Kembalikan ke contoh?', 'Reset to the example?')) && setD(blank())} className="rounded-xl border px-4 py-2 text-sm text-muted-foreground hover:bg-muted">
          {t('Mulai ulang', 'Start over')}
        </button>
      </div>
      <Note>{t('Tersimpan di perangkat ini. Komponen mengikuti format modul ajar Kurikulum Merdeka; pada kerangka Pembelajaran Mendalam kegiatan diberi label memahami, mengaplikasi, merefleksi. Sesuaikan dengan format sekolahmu di Word.', 'Saved on this device. Sections follow the Kurikulum Merdeka teaching module; the Deep Learning frame labels activities as understand, apply, reflect. Adjust to your school’s format in Word.')}</Note>
    </div>
  )
}
