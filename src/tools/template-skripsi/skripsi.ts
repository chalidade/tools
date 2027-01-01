// Builds a thesis skeleton as a Word file: margins, font, spacing and page
// numbers per the campus guide (roman for the front matter, arabic from
// BAB I), Heading 1/2 styles that feed an automatic table of contents.

export interface Chapter {
  title: string
  subs: string[]
}
export interface Format {
  /** Margins in cm. */
  top: number
  left: number
  bottom: number
  right: number
  font: string
  /** Points. */
  size: number
  /** Line spacing: 1, 1.5 or 2. */
  spacing: number
  /** First-line indent in cm. */
  indent: number
  pageNum: 'bottom-center' | 'top-right' | 'bottom-right'
  /** Section labels: 1.1 or A. */
  subStyle: 'decimal' | 'letter'
}
/** What the cover and front matter say; empty fields become placeholders. */
export interface Info {
  kind: string
  title: string
  name: string
  /** Student number. */
  nim: string
  /** Study programme. */
  prodi: string
  faculty: string
  university: string
  city: string
  year: string
  /** One per line. */
  advisors: string
  purpose: string
}
/** Which front matter pages to include. */
export interface Front {
  approval: boolean
  statement: boolean
  preface: boolean
  abstractId: boolean
  abstractEn: boolean
  toc: boolean
  tables: boolean
  figures: boolean
  appendices: boolean
}
export interface Logo {
  data: ArrayBuffer
  type: 'png' | 'jpg'
  /** Size in pixels, for the proportions. */
  w: number
  h: number
}

/** 4 → "IV". */
export const roman = (n: number): string =>
  [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]].reduce<[string, number]>(
    ([s, r], [sym, v]) => {
      while (r >= (v as number)) {
        s += sym
        r -= v as number
      }
      return [s, r]
    },
    ['', n],
  )[0]

/** The label of section `i` (from 0): "2.1" or "A.". */
export const subLabel = (f: Format, chapter: number, i: number): string => (f.subStyle === 'decimal' ? `${chapter}.${i + 1}` : `${String.fromCharCode(65 + i)}.`)

/** Chapter outlines: quantitative, qualitative, engineering project. */
export const PRESETS: Record<'kuanti' | 'kuali' | 'ta', Chapter[]> = {
  kuanti: [
    { title: 'PENDAHULUAN', subs: ['Latar Belakang', 'Rumusan Masalah', 'Tujuan Penelitian', 'Manfaat Penelitian', 'Batasan Masalah', 'Sistematika Penulisan'] },
    { title: 'TINJAUAN PUSTAKA', subs: ['Landasan Teori', 'Penelitian Terdahulu', 'Kerangka Pemikiran', 'Hipotesis'] },
    { title: 'METODE PENELITIAN', subs: ['Jenis dan Pendekatan Penelitian', 'Lokasi dan Waktu Penelitian', 'Populasi dan Sampel', 'Definisi Operasional Variabel', 'Teknik Pengumpulan Data', 'Uji Validitas dan Reliabilitas', 'Teknik Analisis Data'] },
    { title: 'HASIL DAN PEMBAHASAN', subs: ['Gambaran Umum Objek Penelitian', 'Hasil Penelitian', 'Uji Hipotesis', 'Pembahasan'] },
    { title: 'PENUTUP', subs: ['Kesimpulan', 'Saran'] },
  ],
  kuali: [
    { title: 'PENDAHULUAN', subs: ['Latar Belakang', 'Fokus Penelitian', 'Tujuan Penelitian', 'Manfaat Penelitian', 'Sistematika Penulisan'] },
    { title: 'KAJIAN PUSTAKA', subs: ['Kajian Teori', 'Penelitian Terdahulu', 'Kerangka Berpikir'] },
    { title: 'METODE PENELITIAN', subs: ['Pendekatan dan Jenis Penelitian', 'Lokasi Penelitian', 'Subjek dan Informan', 'Teknik Pengumpulan Data', 'Keabsahan Data', 'Teknik Analisis Data'] },
    { title: 'HASIL PENELITIAN DAN PEMBAHASAN', subs: ['Deskripsi Lokasi Penelitian', 'Paparan Data', 'Temuan Penelitian', 'Pembahasan'] },
    { title: 'PENUTUP', subs: ['Kesimpulan', 'Saran'] },
  ],
  ta: [
    { title: 'PENDAHULUAN', subs: ['Latar Belakang', 'Rumusan Masalah', 'Tujuan', 'Batasan Masalah', 'Manfaat'] },
    { title: 'LANDASAN TEORI', subs: ['Tinjauan Pustaka', 'Dasar Teori'] },
    { title: 'ANALISIS DAN PERANCANGAN', subs: ['Analisis Kebutuhan', 'Perancangan Sistem', 'Perancangan Antarmuka'] },
    { title: 'IMPLEMENTASI DAN PENGUJIAN', subs: ['Implementasi', 'Pengujian', 'Hasil Pengujian'] },
    { title: 'PENUTUP', subs: ['Kesimpulan', 'Saran'] },
  ],
}

const CM = 567

/** The thesis skeleton as a Word document. */
export async function buildDocx(info: Info, fmt: Format, front: Front, chapters: Chapter[], logo: Logo | null): Promise<Blob> {
  const d = await import('docx')
  const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Footer, Header, PageNumber, NumberFormat, TableOfContents, ImageRun, LineRuleType, SectionType } = d
  const line = Math.round(240 * fmt.spacing)
  const sz = fmt.size * 2
  const run = (text: string, o: { bold?: boolean; italic?: boolean; size?: number; caps?: boolean } = {}) =>
    text.split('\n').map((t, i) => new TextRun({ text: o.caps ? t.toUpperCase() : t, bold: o.bold, italics: o.italic, size: o.size, break: i ? 1 : undefined }))
  const center = (text: string, o: Parameters<typeof run>[1] & { after?: number; before?: number } = {}) =>
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 0, before: o.before ?? 0, line: 240, lineRule: LineRuleType.AUTO }, indent: { firstLine: 0 }, children: run(text, o) })
  const h1 = (text: string, pageBreak = false) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: pageBreak, children: run(text) })
  const h2 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: run(text) })
  const p = (text: string) => new Paragraph({ children: run(text) })
  const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [] }))
  const pageNo = () => {
    const para = new Paragraph({
      alignment: fmt.pageNum === 'bottom-center' ? AlignmentType.CENTER : AlignmentType.RIGHT,
      indent: { firstLine: 0 },
      children: [new TextRun({ children: [PageNumber.CURRENT] })],
    })
    return fmt.pageNum === 'top-right' ? { headers: { default: new Header({ children: [para] }) } } : { footers: { default: new Footer({ children: [para] }) } }
  }
  const page = {
    size: { width: 11906, height: 16838 },
    margin: { top: Math.round(fmt.top * CM), left: Math.round(fmt.left * CM), bottom: Math.round(fmt.bottom * CM), right: Math.round(fmt.right * CM) },
  }

  // cover
  const cover = [
    center(info.kind.toUpperCase(), { bold: true, size: 28, after: 360 }),
    center(info.title || 'JUDUL', { bold: true, size: 28, caps: true, after: 480 }),
    ...(info.purpose ? [center(info.purpose, { italic: true, after: 480 })] : []),
    ...(logo
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 480 },
            children: [new ImageRun({ type: logo.type, data: logo.data, transformation: { width: Math.round((logo.w / logo.h) * 150), height: 150 } })],
          }),
        ]
      : blank(3)),
    center('Disusun oleh:', { after: 120 }),
    center(info.name || 'NAMA MAHASISWA', { bold: true }),
    center(info.nim ? `NIM ${info.nim}` : 'NIM', { after: 960 }),
    center([info.prodi && `PROGRAM STUDI ${info.prodi}`, info.faculty && `FAKULTAS ${info.faculty}`, info.university, info.city, info.year].filter(Boolean).join('\n'), { bold: true, caps: true }),
  ]

  // front matter
  const fm: InstanceType<typeof Paragraph>[] = []
  let first = true
  const fh = (t: string) => {
    fm.push(h1(t, !first))
    first = false
  }
  if (front.approval) {
    fh('LEMBAR PENGESAHAN')
    fm.push(center(info.title || 'JUDUL', { bold: true, caps: true, after: 240 }), center(`${info.name || 'Nama'} — ${info.nim || 'NIM'}`, { after: 480 }), p(`Telah disetujui dan disahkan pada tanggal ............................`))
    for (const a of (info.advisors || 'Pembimbing I\nPembimbing II').split('\n').filter(Boolean)) fm.push(...blank(1), p(a), ...blank(2), p('(..........................................)'))
  }
  if (front.statement) {
    fh('PERNYATAAN KEASLIAN')
    fm.push(p(`Saya yang bertanda tangan di bawah ini, ${info.name || '[nama]'} (NIM ${info.nim || '[NIM]'}), menyatakan bahwa ${info.kind.toLowerCase()} berjudul "${info.title || '[judul]'}" adalah hasil karya saya sendiri dan bukan plagiat. Semua sumber yang dikutip telah saya nyatakan dengan benar.`), ...blank(2), p(`${info.city || '[Kota]'}, ......................... ${info.year}`), ...blank(3), p(info.name || '[Nama]'))
  }
  if (front.preface) {
    fh('KATA PENGANTAR')
    fm.push(p('[Ucapan syukur, maksud penulisan, dan terima kasih kepada pembimbing, keluarga, dan pihak yang membantu.]'), ...blank(2), p(`${info.city || '[Kota]'}, ${info.year}`), p('Penulis'))
  }
  if (front.abstractId) {
    fh('ABSTRAK')
    fm.push(p('[Latar belakang singkat, tujuan, metode, hasil utama dan kesimpulan dalam 150–250 kata.]'), p('Kata kunci: [3–5 kata kunci]'))
  }
  if (front.abstractEn) {
    fh('ABSTRACT')
    fm.push(new Paragraph({ children: run('[The same abstract in English.]', { italic: true }) }), new Paragraph({ children: run('Keywords: [3–5 keywords]', { italic: true }) }))
  }
  if (front.toc) {
    fm.push(new Paragraph({ pageBreakBefore: !first, alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: run('DAFTAR ISI', { bold: true }) }))
    first = false
    fm.push(new TableOfContents('DAFTAR ISI', { hyperlink: true, headingStyleRange: '1-2' }) as unknown as InstanceType<typeof Paragraph>)
  }
  if (front.tables) {
    fh('DAFTAR TABEL')
    fm.push(p('[Tabel 1.1 ........................................ halaman]'))
  }
  if (front.figures) {
    fh('DAFTAR GAMBAR')
    fm.push(p('[Gambar 1.1 ........................................ halaman]'))
  }
  if (front.appendices) {
    fh('DAFTAR LAMPIRAN')
    fm.push(p('[Lampiran 1 ........................................ halaman]'))
  }

  // body
  const body: InstanceType<typeof Paragraph>[] = []
  chapters.forEach((c, i) => {
    body.push(h1(`BAB ${roman(i + 1)}\n${c.title.toUpperCase()}`, i > 0))
    c.subs.filter((s) => s.trim()).forEach((s, j) => body.push(h2(`${subLabel(fmt, i + 1, j)} ${s}`), p(`[Isi ${s.toLowerCase()}.]`)))
  })
  body.push(h1('DAFTAR PUSTAKA', true), new Paragraph({ indent: { left: 720, hanging: 720, firstLine: 0 }, children: run('[Penulis, A. (Tahun). Judul buku. Kota: Penerbit.]') }))
  body.push(h1('LAMPIRAN', true), p('[Lampiran 1. Instrumen penelitian]'))

  const doc = new Document({
    features: { updateFields: true },
    styles: {
      default: { document: { run: { font: fmt.font, size: sz }, paragraph: { spacing: { line, lineRule: LineRuleType.AUTO, after: 0 } } } },
      paragraphStyles: [
        { id: 'Normal', name: 'Normal', run: { font: fmt.font, size: sz }, paragraph: { alignment: AlignmentType.JUSTIFIED, indent: { firstLine: Math.round(fmt.indent * CM) }, spacing: { line, lineRule: LineRuleType.AUTO } } },
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: fmt.font, size: sz + 4, bold: true, color: '000000' }, paragraph: { alignment: AlignmentType.CENTER, indent: { firstLine: 0 }, spacing: { after: 480, line: 360 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: fmt.font, size: sz, bold: true, color: '000000' }, paragraph: { alignment: AlignmentType.LEFT, indent: { firstLine: 0 }, spacing: { before: 240 }, outlineLevel: 1 } },
      ],
    },
    sections: [
      { properties: { page }, children: cover },
      ...(fm.length ? [{ properties: { type: SectionType.NEXT_PAGE, page: { ...page, pageNumbers: { start: 2, formatType: NumberFormat.LOWER_ROMAN } } }, ...pageNo(), children: fm }] : []),
      { properties: { type: SectionType.NEXT_PAGE, page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } }, ...pageNo(), children: body },
    ],
  })
  return Packer.toBlob(doc)
}
