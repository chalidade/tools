// Word counts per chapter from a .docx: paragraphs read from
// word/document.xml (jszip), a new chapter starts at a Heading 1 paragraph
// or a line that reads "BAB I/II/1…" or a known front/back-matter title.

const CHAPTER = /^(bab\s+([ivxlc]+|\d+)\b|chapter\s+\d+|daftar pustaka|references|lampiran|appendix|abstrak|abstract|kata pengantar)/i

export const countWords = (s: string) => (s.match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) ?? []).length

export async function docxChapters(file: File): Promise<{ title: string; words: number }[]> {
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(file)
  const xml = await zip.file('word/document.xml')?.async('string')
  if (!xml) throw new Error('no document.xml')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  const out: { title: string; words: number }[] = []
  let cur = { title: '(Awal)', words: 0 }
  for (const p of Array.from(doc.getElementsByTagNameNS(W, 'p'))) {
    const text = Array.from(p.getElementsByTagNameNS(W, 't')).map((x) => x.textContent ?? '').join('').trim()
    if (!text) continue
    const style = p.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') ?? ''
    if (/^(heading1|judul1|1)$/i.test(style.replace(/\s/g, '')) || (CHAPTER.test(text) && text.length < 80)) {
      if (cur.words || out.length || cur.title !== '(Awal)') out.push(cur)
      cur = { title: text.slice(0, 60), words: 0 }
      continue
    }
    cur.words += countWords(text)
  }
  out.push(cur)
  return out.filter((c) => c.words > 0 || c.title !== '(Awal)')
}
