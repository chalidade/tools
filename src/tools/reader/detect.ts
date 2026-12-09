// Which reader opens a file, without React. Reader.tsx and the reader
// packages' headless API share it.

export type DocKind = 'pdf' | 'docx' | 'xlsx' | 'pptx'

export const DOC_KINDS: readonly DocKind[] = ['pdf', 'docx', 'xlsx', 'pptx']

/** A file the readers open (`kind`), an old binary Office file they can't (`legacy`), or null. */
export type Detected = { kind: DocKind } | { legacy: 'doc' | 'xls' | 'ppt' } | null

/** The `accept` list of a file picker for one format. */
export const ACCEPT: Record<DocKind, string> = {
  pdf: '.pdf,application/pdf',
  docx: '.docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: '.xlsx,.xlsm,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: '.pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

/** Sorts a file by its name and MIME type (a File, or anything with `name` and `type`). */
export function detectDocument(file: { name: string; type: string }): Detected {
  const name = file.name.toLowerCase()
  const ext = name.slice(name.lastIndexOf('.') + 1)
  if (ext === 'pdf' || file.type === 'application/pdf') return { kind: 'pdf' }
  if (ext === 'docx' || file.type.includes('wordprocessingml')) return { kind: 'docx' }
  if (ext === 'xlsx' || ext === 'xlsm' || ext === 'csv' || file.type === 'text/csv' || file.type.includes('spreadsheetml')) return { kind: 'xlsx' }
  if (ext === 'pptx' || file.type.includes('presentationml')) return { kind: 'pptx' }
  if (ext === 'doc' || ext === 'xls' || ext === 'ppt') return { legacy: ext }
  return null
}

/** One `accept` list for all four formats, `first` leading. */
export const acceptAll = (first: DocKind = 'pdf') => [first, ...DOC_KINDS.filter((k) => k !== first)].map((k) => ACCEPT[k]).join(',')
