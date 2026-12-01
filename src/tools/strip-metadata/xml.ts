// Pure helpers for Office docProps XML (no DOM, so they run in Node too).

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
export const decodeXml = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e: string) =>
    e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : entities[e.toLowerCase()],
  )

const esc = (tag: string) => tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Text of the first <tag>…</tag>, or null when absent or empty. */
export function xmlValue(xml: string, tag: string): string | null {
  const m = new RegExp(`<${esc(tag)}(?:\\s[^>]*)?>([\\s\\S]*?)</${esc(tag)}>`).exec(xml)
  const v = m ? decodeXml(m[1].replace(/<[^>]+>/g, '')).trim() : ''
  return v || null
}

/** Removes every <tag>…</tag> and <tag/> element. */
export function removeTags(xml: string, tags: string[]): string {
  let out = xml
  for (const tag of tags) {
    out = out.replace(new RegExp(`<${esc(tag)}(?:\\s[^>]*)?>[\\s\\S]*?</${esc(tag)}>`, 'g'), '')
    out = out.replace(new RegExp(`<${esc(tag)}(?:\\s[^>]*)?/>`, 'g'), '')
  }
  return out
}

/** [tag, label as [id, en]] */
export const CORE_FIELDS: [string, [string, string]][] = [
  ['dc:creator', ['Penulis', 'Author']],
  ['cp:lastModifiedBy', ['Terakhir diubah oleh', 'Last modified by']],
  ['dc:title', ['Judul', 'Title']],
  ['dc:subject', ['Subjek', 'Subject']],
  ['cp:keywords', ['Kata kunci', 'Keywords']],
  ['dc:description', ['Komentar / deskripsi', 'Comments / description']],
  ['cp:category', ['Kategori', 'Category']],
  ['cp:contentStatus', ['Status', 'Status']],
  ['dcterms:created', ['Dibuat', 'Created']],
  ['dcterms:modified', ['Terakhir disimpan', 'Last saved']],
  ['cp:lastPrinted', ['Terakhir dicetak', 'Last printed']],
  ['cp:revision', ['Nomor revisi', 'Revision number']],
]

export const APP_FIELDS: [string, [string, string]][] = [
  ['Company', ['Perusahaan', 'Company']],
  ['Manager', ['Manajer', 'Manager']],
  ['Application', ['Aplikasi', 'Software']],
  ['AppVersion', ['Versi aplikasi', 'Software version']],
  ['Template', ['Templat', 'Template']],
  ['TotalTime', ['Total waktu edit (menit)', 'Total editing time (min)']],
  ['HyperlinkBase', ['Basis tautan', 'Hyperlink base']],
]

/** Drops a part's Override from [Content_Types].xml and its Relationship from a .rels file. */
export function dropPart(contentTypes: string, rels: string, partName: string) {
  const name = esc(partName)
  const ct = contentTypes.replace(new RegExp(`<Override\\b[^>]*PartName="/${name}"[^>]*/>`, 'g'), '')
  const rel = rels.replace(new RegExp(`<Relationship\\b[^>]*Target="/?${name}"[^>]*/>`, 'g'), '')
  return { contentTypes: ct, rels: rel }
}
