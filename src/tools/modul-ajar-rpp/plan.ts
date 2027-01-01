import type { Block } from '@/lib/docx-blocks'
import { tr } from '@/lib/i18n'

// Lesson plan (modul ajar) of the Indonesian curriculum, as document blocks.

export interface Plan {
  /** pm: Pembelajaran Mendalam (2025), km: Kurikulum Merdeka with P5. */
  frame: 'pm' | 'km'
  author: string
  school: string
  phase: string
  subject: string
  topic: string
  time: string
  year: string
  cp: string
  /** One objective per line, as are questions, activities, assessment and reflection. */
  tp: string
  /** Indonesian names from `DIMENSIONS`. */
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

/**
 * Dimensions to tick, [Indonesian, English]: the eight "dimensi profil lulusan"
 * of Pembelajaran Mendalam (Kemendikdasmen, 2025) and Profil Pelajar Pancasila
 * (Kurikulum Merdeka, 2022).
 */
export const DIMENSIONS: Record<Plan['frame'], [string, string][]> = {
  pm: [
    ['Keimanan dan ketakwaan terhadap Tuhan YME', 'Faith and devotion to God'],
    ['Kewargaan', 'Citizenship'],
    ['Penalaran kritis', 'Critical reasoning'],
    ['Kreativitas', 'Creativity'],
    ['Kolaborasi', 'Collaboration'],
    ['Kemandirian', 'Independence'],
    ['Kesehatan', 'Health'],
    ['Komunikasi', 'Communication'],
  ],
  km: [
    ['Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia', 'Faith, devotion to God and noble character'],
    ['Berkebinekaan global', 'Global diversity'],
    ['Bergotong royong', 'Working together'],
    ['Mandiri', 'Independent'],
    ['Bernalar kritis', 'Critical reasoning'],
    ['Kreatif', 'Creative'],
  ],
}

/** The example the form starts with. */
export const blank = (): Plan => ({
  frame: 'pm',
  author: '',
  school: '',
  phase: tr('Fase B / Kelas 4', 'Phase B / Grade 4'),
  subject: tr('IPAS', 'Science'),
  topic: tr('Siklus air', 'The water cycle'),
  time: tr('2 × 35 menit', '2 × 35 minutes'),
  year: '2026/2027',
  cp: tr(
    'Peserta didik menyelidiki bagaimana hubungan saling ketergantungan antarkomponen biotik-abiotik dapat memengaruhi kestabilan suatu ekosistem di lingkungan sekitarnya.',
    'Students investigate how living and non-living parts of an ecosystem depend on each other and how that affects its stability around them.',
  ),
  tp: tr('Menjelaskan tahapan siklus air\nMembuat model sederhana siklus air\nMenyebutkan upaya menjaga ketersediaan air bersih', 'Explain the stages of the water cycle\nBuild a simple model of the water cycle\nName ways to protect the supply of clean water'),
  dims: ['Penalaran kritis', 'Kolaborasi'],
  meaning: tr('Air yang kita pakai setiap hari terus berputar di alam; menjaganya berarti menjaga kehidupan.', 'The water we use every day keeps moving through nature; looking after it means looking after life.'),
  questions: tr('Dari mana asal air hujan?\nMengapa sumur bisa kering saat kemarau?', 'Where does rain come from?\nWhy can a well run dry in the dry season?'),
  start: tr('Salam, doa, presensi.\nApersepsi: menunjukkan gelas berisi es yang berembun.\nMenyampaikan tujuan pembelajaran.', 'Greeting and attendance.\nWarm-up: show a glass of ice with droplets on the outside.\nShare the learning objectives.'),
  core: tr(
    'Peserta didik mengamati video siklus air.\nBerkelompok membuat model siklus air dari plastik dan air hangat.\nPresentasi hasil pengamatan tiap kelompok.',
    'Students watch a video on the water cycle.\nGroups build a water cycle model from plastic and warm water.\nEach group presents what it observed.',
  ),
  close: tr('Menyimpulkan bersama.\nRefleksi: hal baru yang dipelajari hari ini.\nDoa penutup.', 'Sum up together.\nReflect: something new learned today.\nClosing.'),
  assess: tr(
    'Diagnostik: tanya jawab awal tentang hujan.\nFormatif: lembar pengamatan model dan presentasi.\nSumatif: 5 soal pilihan ganda dan 1 uraian.',
    'Diagnostic: opening questions about rain.\nFormative: observation sheet for the model and presentation.\nSummative: 5 multiple-choice questions and 1 essay.',
  ),
  media: tr('Video siklus air, plastik bening, air hangat, es batu, buku siswa IPAS kelas 4.', 'Water cycle video, clear plastic, warm water, ice cubes, grade 4 science textbook.'),
  reflect: tr('Bagian mana yang paling sulit dipahami?\nApa yang akan kamu lakukan untuk menghemat air?', 'Which part was hardest to understand?\nWhat will you do to save water?'),
})

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

/** The plan as a document, in the current language. */
export function planBlocks(d: Plan): Block[] {
  const deep = d.frame === 'pm'
  return [
    { kind: 'title', text: `${tr('MODUL AJAR', 'LESSON PLAN:')} ${d.subject.toUpperCase()}${d.topic ? ` — ${d.topic.toUpperCase()}` : ''}` },
    { kind: 'h', text: tr('A. Informasi Umum', 'A. General Information') },
    {
      kind: 'table',
      widths: [1, 2],
      rows: [
        [tr('Penyusun', 'Author'), d.author],
        [tr('Satuan pendidikan', 'School'), d.school],
        [tr('Fase / kelas', 'Phase / class'), d.phase],
        [tr('Mata pelajaran', 'Subject'), d.subject],
        [tr('Topik / materi', 'Topic'), d.topic],
        [tr('Alokasi waktu', 'Time'), d.time],
        [tr('Tahun ajaran', 'School year'), d.year],
      ],
    },
    { kind: 'h', text: tr('B. Capaian Pembelajaran', 'B. Learning Outcome') },
    { kind: 'p', text: d.cp },
    { kind: 'h', text: tr('C. Tujuan Pembelajaran', 'C. Learning Objectives') },
    { kind: 'list', ordered: true, items: lines(d.tp) },
    { kind: 'h', text: deep ? tr('D. Dimensi Profil Lulusan', 'D. Graduate Profile Dimensions') : tr('D. Profil Pelajar Pancasila', 'D. Pancasila Student Profile') },
    { kind: 'list', items: DIMENSIONS[d.frame].filter(([id]) => d.dims.includes(id)).map(([id, en]) => tr(id, en)) },
    { kind: 'h', text: tr('E. Pemahaman Bermakna', 'E. Meaningful Understanding') },
    { kind: 'p', text: d.meaning },
    { kind: 'h', text: tr('F. Pertanyaan Pemantik', 'F. Trigger Questions') },
    { kind: 'list', items: lines(d.questions) },
    { kind: 'h', text: tr('G. Kegiatan Pembelajaran', 'G. Learning Activities') },
    { kind: 'p', text: deep ? tr('Pendahuluan (memahami)', 'Opening (understand)') : tr('Pendahuluan', 'Opening'), bold: true },
    { kind: 'list', ordered: true, items: lines(d.start) },
    { kind: 'p', text: deep ? tr('Inti (mengaplikasi)', 'Core (apply)') : tr('Inti', 'Core'), bold: true },
    { kind: 'list', ordered: true, items: lines(d.core) },
    { kind: 'p', text: deep ? tr('Penutup (merefleksi)', 'Closing (reflect)') : tr('Penutup', 'Closing'), bold: true },
    { kind: 'list', ordered: true, items: lines(d.close) },
    { kind: 'h', text: tr('H. Asesmen', 'H. Assessment') },
    { kind: 'list', items: lines(d.assess) },
    { kind: 'h', text: tr('I. Media dan Sumber Belajar', 'I. Media and Resources') },
    { kind: 'p', text: d.media },
    { kind: 'h', text: tr('J. Refleksi Peserta Didik', 'J. Student Reflection') },
    { kind: 'list', items: lines(d.reflect) },
    { kind: 'p', text: tr('\n\nMengetahui,\nKepala Sekolah\n\n\n\n(.................................)', '\n\nApproved by,\nPrincipal\n\n\n\n(.................................)') },
  ]
}
