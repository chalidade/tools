// Employment documents in plain Indonesian, written for this tool: fixed-term
// contract (PKWT), permanent contract (PKWTT), appointment decree (SK) and
// warning letters (SP 1–3). They follow the Manpower Law (UU 13/2003 as
// amended by UU 6/2023) and PP 35/2021 in outline; the user adapts them.

import type { Block } from '@/lib/simple-doc'
import { amountWords } from '@/tools/kwitansi/pdf'

export type Kind = 'pkwt' | 'pkwtt' | 'sk' | 'sp'

export interface Data {
  kind: Kind
  number: string
  place: string
  date: string
  company: string
  companyAddress: string
  signer: string
  signerTitle: string
  name: string
  idNo: string
  birth: string
  address: string
  position: string
  department: string
  start: string
  end: string
  salary: number
  allowance: string
  hours: string
  probation: number
  spLevel: 1 | 2 | 3
  violation: string
  previous: string
}

const longDate = (iso: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '...................')
const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString('id-ID')}`
const or = (s: string, blank = '...................') => s.trim() || blank

function parties(d: Data): Block[] {
  return [
    { kind: 'p', text: 'Yang bertanda tangan di bawah ini:' },
    { kind: 'table', rows: [['Nama', `: ${or(d.signer)}`], ['Jabatan', `: ${or(d.signerTitle)}`], ['Alamat', `: ${or(d.companyAddress)}`]], widths: [1, 4] },
    { kind: 'p', text: `dalam hal ini bertindak untuk dan atas nama ${or(d.company)}, selanjutnya disebut PIHAK PERTAMA.` },
    { kind: 'table', rows: [['Nama', `: ${or(d.name)}`], ['NIK', `: ${or(d.idNo)}`], ['Tempat, tgl. lahir', `: ${or(d.birth)}`], ['Alamat', `: ${or(d.address)}`]], widths: [1, 4] },
    { kind: 'p', text: 'dalam hal ini bertindak untuk dan atas nama diri sendiri, selanjutnya disebut PIHAK KEDUA.' },
  ]
}
const signBoth = (d: Data): Block => ({ kind: 'table', rows: [['PIHAK PERTAMA', 'PIHAK KEDUA'], ['\n\n\n', '\n\n\n'], [or(d.signer), or(d.name)]], widths: [1, 1] })
const pay = (d: Data) => `${rupiah(d.salary)} (${amountWords(d.salary).replace(/^./, (c) => c.toLowerCase())})`

export function build(d: Data): Block[] {
  const head = (title: string): Block[] => [{ kind: 'title', text: title }, { kind: 'p', text: `Nomor: ${or(d.number)}` }]
  if (d.kind === 'pkwt' || d.kind === 'pkwtt') {
    const fixed = d.kind === 'pkwt'
    const n = { i: 0 }
    const pasal = (title: string, text: string): Block[] => [{ kind: 'h', text: `Pasal ${++n.i}\n${title}` }, { kind: 'p', text }]
    return [
      ...head(fixed ? 'PERJANJIAN KERJA WAKTU TERTENTU (PKWT)' : 'PERJANJIAN KERJA WAKTU TIDAK TERTENTU (PKWTT)'),
      { kind: 'p', text: `Pada hari ini, ${longDate(d.date)}, bertempat di ${or(d.place)}:` },
      ...parties(d),
      { kind: 'p', text: 'Kedua pihak sepakat mengikatkan diri dalam perjanjian kerja dengan ketentuan sebagai berikut.' },
      ...pasal('Jabatan dan Tugas', `PIHAK PERTAMA mempekerjakan PIHAK KEDUA sebagai ${or(d.position)}${d.department ? ` pada bagian ${d.department}` : ''}. PIHAK KEDUA melaksanakan tugas sesuai uraian jabatan dan arahan atasan, serta mematuhi peraturan perusahaan.`),
      ...(fixed
        ? pasal('Jangka Waktu', `Perjanjian ini berlaku sejak ${longDate(d.start)} sampai dengan ${longDate(d.end)}. Perjanjian dapat diperpanjang atas kesepakatan kedua pihak, dengan jangka waktu keseluruhan tidak melebihi 5 (lima) tahun. PKWT tidak mensyaratkan masa percobaan.`)
        : pasal('Mulai Bekerja dan Masa Percobaan', `PIHAK KEDUA mulai bekerja pada ${longDate(d.start)}.${d.probation ? ` Masa percobaan ${d.probation} bulan (paling lama 3 bulan), dengan upah tidak kurang dari upah minimum yang berlaku.` : ''} Hubungan kerja ini berlaku untuk waktu tidak tertentu.`)),
      ...pasal('Upah dan Tunjangan', `PIHAK KEDUA menerima upah pokok sebesar ${pay(d)} per bulan${d.allowance.trim() ? `, ditambah ${d.allowance.trim()}` : ''}. Upah dibayarkan setiap bulan dan dikenakan potongan pajak serta iuran BPJS sesuai ketentuan.`),
      ...pasal('Waktu Kerja', `Waktu kerja ${or(d.hours, '40 jam per minggu')}. Kerja lembur dilakukan atas perintah atasan dan dibayar sesuai ketentuan perundang-undangan.`),
      ...pasal('Hak dan Kewajiban', 'PIHAK KEDUA berhak atas cuti tahunan, istirahat, dan jaminan sosial ketenagakerjaan dan kesehatan sesuai peraturan. PIHAK KEDUA wajib menjaga kerahasiaan perusahaan, menjaga aset perusahaan, dan bekerja dengan jujur dan bertanggung jawab.'),
      ...(fixed
        ? pasal('Berakhirnya Perjanjian', 'Perjanjian berakhir pada tanggal yang disebut di atas atau karena alasan yang diatur perundang-undangan. Saat PKWT berakhir, PIHAK KEDUA berhak atas uang kompensasi sesuai PP 35/2021. Pihak yang mengakhiri perjanjian sebelum waktunya wajib membayar ganti rugi sesuai ketentuan yang berlaku.')
        : pasal('Pemutusan Hubungan Kerja', 'Pemutusan hubungan kerja dilakukan sesuai peraturan perusahaan dan peraturan perundang-undangan, termasuk hak pesangon, uang penghargaan masa kerja, dan uang penggantian hak yang berlaku.')),
      ...pasal('Penyelesaian Perselisihan', 'Perselisihan diselesaikan lebih dulu secara musyawarah. Bila tidak tercapai, diselesaikan melalui mekanisme penyelesaian perselisihan hubungan industrial yang berlaku.'),
      ...pasal('Penutup', 'Perjanjian ini dibuat rangkap 2 (dua) bermeterai cukup dan mempunyai kekuatan hukum yang sama, masing-masing untuk PIHAK PERTAMA dan PIHAK KEDUA.'),
      { kind: 'p', text: `${or(d.place)}, ${longDate(d.date)}` },
      signBoth(d),
    ]
  }
  if (d.kind === 'sk') {
    return [
      { kind: 'title', text: `SURAT KEPUTUSAN DIREKSI ${or(d.company).toUpperCase()}` },
      { kind: 'p', text: `Nomor: ${or(d.number)}` },
      { kind: 'p', text: 'TENTANG\nPENGANGKATAN KARYAWAN TETAP', bold: true },
      { kind: 'h', text: 'Menimbang' },
      { kind: 'list', ordered: false, items: [`bahwa Saudara/i ${or(d.name)} telah menunjukkan kinerja dan sikap kerja yang baik;`, 'bahwa untuk kelancaran operasional perusahaan perlu menetapkan status kepegawaian yang bersangkutan.'] },
      { kind: 'h', text: 'Mengingat' },
      { kind: 'list', ordered: false, items: ['Undang-Undang Nomor 13 Tahun 2003 tentang Ketenagakerjaan sebagaimana telah diubah dengan Undang-Undang Nomor 6 Tahun 2023;', 'Peraturan Pemerintah Nomor 35 Tahun 2021;', 'Peraturan perusahaan yang berlaku.'] },
      { kind: 'h', text: 'MEMUTUSKAN' },
      { kind: 'p', text: 'Menetapkan:' },
      { kind: 'list', ordered: true, items: [
        `Mengangkat Saudara/i ${or(d.name)}${d.idNo ? `, NIK ${d.idNo}` : ''}, sebagai karyawan tetap dengan jabatan ${or(d.position)}${d.department ? ` pada bagian ${d.department}` : ''}, terhitung mulai ${longDate(d.start)}.`,
        `Kepada yang bersangkutan diberikan upah pokok ${pay(d)} per bulan${d.allowance.trim() ? ` serta ${d.allowance.trim()}` : ''}, dan hak lain sesuai peraturan perusahaan.`,
        'Yang bersangkutan wajib mematuhi peraturan perusahaan dan melaksanakan tugas dengan penuh tanggung jawab.',
        'Keputusan ini berlaku sejak tanggal ditetapkan, dengan ketentuan apabila di kemudian hari terdapat kekeliruan akan diperbaiki sebagaimana mestinya.',
      ] },
      { kind: 'p', text: `Ditetapkan di ${or(d.place)}\npada tanggal ${longDate(d.date)}\n${or(d.company)}\n\n\n\n${or(d.signer)}\n${or(d.signerTitle)}` },
    ]
  }
  const lvl = ['PERTAMA', 'KEDUA', 'KETIGA'][d.spLevel - 1]
  const end = d.date ? new Date(`${d.date}T12:00:00`) : null
  end?.setMonth(end.getMonth() + 6)
  return [
    ...head(`SURAT PERINGATAN ${lvl} (SP-${d.spLevel})`),
    { kind: 'p', text: 'Kepada Yth.' },
    { kind: 'table', rows: [['Nama', `: ${or(d.name)}`], ['Jabatan', `: ${or(d.position)}`], ['Bagian', `: ${or(d.department, '-')}`]], widths: [1, 4] },
    { kind: 'p', text: `Berdasarkan catatan dan evaluasi atasan, Saudara/i telah melakukan pelanggaran berupa: ${or(d.violation)}.` },
    ...(d.previous.trim() ? [{ kind: 'p' as const, text: `Sebelumnya Saudara/i telah menerima ${d.previous.trim()}.` }] : []),
    { kind: 'p', text: `Atas pelanggaran tersebut, perusahaan memberikan Surat Peringatan ${lvl}. Surat peringatan ini berlaku selama 6 (enam) bulan sejak tanggal diterbitkan, yaitu sampai dengan ${end ? longDate(`${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`) : '...................'}.` },
    { kind: 'p', text: d.spLevel < 3 ? 'Apabila dalam masa berlakunya Saudara/i kembali melakukan pelanggaran, perusahaan akan memberikan sanksi yang lebih berat sesuai peraturan perusahaan.' : 'Ini adalah peringatan terakhir. Apabila dalam masa berlakunya Saudara/i kembali melakukan pelanggaran, perusahaan dapat melakukan pemutusan hubungan kerja sesuai peraturan perundang-undangan.' },
    { kind: 'p', text: 'Demikian surat peringatan ini dibuat untuk menjadi perhatian dan perbaikan.' },
    { kind: 'p', text: `${or(d.place)}, ${longDate(d.date)}` },
    { kind: 'table', rows: [['Diterbitkan oleh,', 'Diterima oleh,'], ['\n\n\n', '\n\n\n'], [`${or(d.signer)}\n${or(d.signerTitle)}`, or(d.name)]], widths: [1, 1] },
  ]
}
