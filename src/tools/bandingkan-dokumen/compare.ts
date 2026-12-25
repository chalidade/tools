// Pure logic for bandingkan-dokumen: turns the text of a DOCX (its XML) or of
// a PDF (pdf.js lines) into paragraphs, then compares two paragraph lists with
// the same diff Bandingkan Teks uses. No DOM and no libraries.

import type { PageText } from '../../lib/pdf-text.ts'
import { diffLines, withInline, type Line, type Piece } from '../text-diff/diff.ts'

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

function unescapeXml(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m
    }
    return ENTITIES[e.toLowerCase()] ?? m
  })
}

export const tidy = (s: string) => s.replace(/[\u00a0\u200b]/g, ' ').replace(/\s+/g, ' ').trim()

/** Paragraph texts of a word/document.xml: runs, tabs and line breaks; deleted tracked text is skipped. */
export function docxParagraphs(xml: string): string[] {
  const out: string[] = []
  for (const chunk of xml.split(/<\/w:p>/)) {
    let text = ''
    const re = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\s*\/>|<w:br\b[^>]*\/?>|<w:noBreakHyphen\s*\/>/g
    for (let m = re.exec(chunk); m; m = re.exec(chunk)) {
      if (m[1] !== undefined) text += unescapeXml(m[1])
      else if (m[0].startsWith('<w:noBreakHyphen')) text += '-'
      else text += ' '
    }
    text = tidy(text)
    if (text) out.push(text)
  }
  return out
}

/** Paragraphs from PDF lines: a new paragraph starts at a larger vertical gap than normal line spacing, or on a new page. */
export function pdfParagraphs(pages: PageText[]): string[] {
  const out: string[] = []
  for (const page of pages) {
    let cur = ''
    let prevY = -Infinity
    let prevSize = 0
    for (const line of page.lines) {
      let text = ''
      let prevRight = -Infinity
      for (const p of line.pieces) {
        if (text && p.x - prevRight > p.size * 0.12) text += ' '
        text += p.text
        prevRight = p.right
      }
      text = tidy(text)
      if (!text) continue
      const gap = line.y - prevY
      const size = Math.max(prevSize, line.size)
      if (cur && gap > size * 1.75) {
        out.push(cur)
        cur = ''
      }
      // A line ending in a hyphen continues the next one's word.
      cur = cur ? (/\w-$/.test(cur) ? cur.slice(0, -1) + text : cur + ' ' + text) : text
      prevY = line.y
      prevSize = line.size
    }
    if (cur) out.push(cur)
  }
  return out
}

export function textParagraphs(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n+/)
    .map(tidy)
    .filter(Boolean)
}

export interface CompareOptions {
  ignoreCase: boolean
  ignoreSpace: boolean
}

/** Paragraph diff with word-level pieces on paragraphs that were edited (a deleted one paired with an added one). */
export function compareParagraphs(a: string[], b: string[], o: CompareOptions): Line[] {
  const oo = { ignoreCase: o.ignoreCase, ignoreSpace: o.ignoreSpace }
  return withInline(diffLines(a.join('\n'), b.join('\n'), oo), oo)
}

export interface Summary {
  same: number
  added: number
  removed: number
  changed: number
  wordsAdded: number
  wordsRemoved: number
}

const wordCount = (s: string) => (s.match(/[\p{L}\p{N}_]+/gu) ?? []).length
const partWords = (parts: Piece[], op: 'add' | 'del') => parts.filter((p) => p.op === op).reduce((n, p) => n + wordCount(p.text), 0)

export function summarize(lines: Line[]): Summary {
  const s: Summary = { same: 0, added: 0, removed: 0, changed: 0, wordsAdded: 0, wordsRemoved: 0 }
  for (const l of lines) {
    if (l.op === 'eq') s.same++
    else if (l.parts) {
      if (l.op === 'del') {
        s.changed++
        s.wordsRemoved += partWords(l.parts, 'del')
      } else s.wordsAdded += partWords(l.parts, 'add')
    } else if (l.op === 'del') {
      s.removed++
      s.wordsRemoved += wordCount(l.text)
    } else {
      s.added++
      s.wordsAdded += wordCount(l.text)
    }
  }
  return s
}

export function identical(s: Summary) {
  return s.added === 0 && s.removed === 0 && s.changed === 0
}
