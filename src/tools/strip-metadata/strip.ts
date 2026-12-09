import { isPdfFile, openPdfDoc } from '@/lib/pdf-doc'
import { APP_FIELDS, CORE_FIELDS, dropPart, removeTags, xmlValue } from './xml'

export type Kind = 'pdf' | 'docx' | 'xlsx' | 'pptx'

export interface Field {
  label: readonly [string, string]
  value: string
}

export interface Inspected {
  kind: Kind
  fields: Field[]
  /** Parts that also carry personal data but are left alone (document comments, tracked changes). */
  notes: ('comments' | 'changes')[]
}

export function kindOf(file: File): Kind | null {
  if (isPdfFile(file)) return 'pdf'
  const m = /\.(docx|xlsx|pptx)$/i.exec(file.name)
  return m ? (m[1].toLowerCase() as Kind) : null
}

const PDF_FIELDS: [string, readonly [string, string]][] = [
  ['Author', ['Penulis', 'Author']],
  ['Title', ['Judul', 'Title']],
  ['Subject', ['Subjek', 'Subject']],
  ['Keywords', ['Kata kunci', 'Keywords']],
  ['Creator', ['Dibuat dengan', 'Created with']],
  ['Producer', ['Pembuat PDF', 'PDF producer']],
  ['CreationDate', ['Dibuat', 'Created']],
  ['ModDate', ['Terakhir diubah', 'Last modified']],
]

async function pdfParts(bytes: Uint8Array) {
  const lib = await import('pdf-lib')
  const doc = await openPdfDoc(bytes)
  // A PDF may have no Info dictionary at all (a stripped one, some generators); lookup throws on undefined.
  const ref = doc.context.trailerInfo.Info
  const info = ref ? (doc.context.lookup(ref, lib.PDFDict) as import('pdf-lib').PDFDict | undefined) : undefined
  return { lib, doc, info }
}

function pdfText(lib: typeof import('pdf-lib'), info: import('pdf-lib').PDFDict, key: string) {
  const v = info.lookup(lib.PDFName.of(key))
  if (v instanceof lib.PDFString || v instanceof lib.PDFHexString) return v.decodeText().trim()
  return ''
}

export async function inspect(file: File): Promise<Inspected> {
  const kind = kindOf(file)!
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (kind === 'pdf') {
    const { lib, doc, info } = await pdfParts(bytes)
    const fields: Field[] = []
    if (info) {
      for (const [key, label] of PDF_FIELDS) {
        const value = pdfText(lib, info, key)
        if (value) fields.push({ label, value })
      }
    }
    if (doc.catalog.has(lib.PDFName.of('Metadata'))) fields.push({ label: ['Metadata XMP', 'XMP metadata'], value: '✓' })
    return { kind, fields, notes: [] }
  }
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(bytes)
  const fields: Field[] = []
  const read = async (path: string) => (await zip.file(path)?.async('string')) ?? ''
  const core = await read('docProps/core.xml')
  const app = await read('docProps/app.xml')
  for (const [tag, label] of CORE_FIELDS) {
    const value = xmlValue(core, tag)
    if (value) fields.push({ label, value })
  }
  for (const [tag, label] of APP_FIELDS) {
    const value = xmlValue(app, tag)
    if (value) fields.push({ label, value })
  }
  const custom = await read('docProps/custom.xml')
  const customCount = (custom.match(/<property\b/g) ?? []).length
  if (customCount) fields.push({ label: ['Properti kustom', 'Custom properties'], value: String(customCount) })
  if (zip.file('docProps/thumbnail.jpeg')) fields.push({ label: ['Gambar mini dokumen', 'Document thumbnail'], value: '✓' })
  const names = Object.keys(zip.files)
  const notes: Inspected['notes'] = []
  if (names.some((n) => /(^|\/)comments\d*\.xml$|\/comments\//i.test(n))) notes.push('comments')
  if (kind === 'docx' && /<w:(ins|del)\b/.test(await read('word/document.xml'))) notes.push('changes')
  return { kind, fields, notes }
}

export async function strip(file: File): Promise<Blob> {
  const kind = kindOf(file)!
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (kind === 'pdf') {
    const { lib, doc, info } = await pdfParts(bytes)
    const ctx = doc.context
    if (info) for (const key of info.keys()) info.delete(key)
    const infoRef = ctx.trailerInfo.Info
    if (infoRef instanceof lib.PDFRef) ctx.delete(infoRef)
    delete ctx.trailerInfo.Info
    const meta = doc.catalog.get(lib.PDFName.of('Metadata'))
    doc.catalog.delete(lib.PDFName.of('Metadata'))
    if (meta instanceof lib.PDFRef) ctx.delete(meta)
    return new Blob([(await doc.save({ updateFieldAppearances: false })) as BlobPart], { type: 'application/pdf' })
  }
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(bytes)
  const text = async (path: string) => (await zip.file(path)?.async('string')) ?? null
  const core = await text('docProps/core.xml')
  if (core) {
    zip.file('docProps/core.xml', removeTags(core, CORE_FIELDS.map(([t]) => t)))
  }
  const app = await text('docProps/app.xml')
  if (app) zip.file('docProps/app.xml', removeTags(app, APP_FIELDS.map(([t]) => t)))
  let types = (await text('[Content_Types].xml')) ?? ''
  let rels = (await text('_rels/.rels')) ?? ''
  for (const part of ['docProps/custom.xml', 'docProps/thumbnail.jpeg']) {
    if (!zip.file(part)) continue
    zip.remove(part)
    ;({ contentTypes: types, rels } = dropPart(types, rels, part))
  }
  if (types) zip.file('[Content_Types].xml', types)
  if (rels) zip.file('_rels/.rels', rels)
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: file.type || undefined })
}
