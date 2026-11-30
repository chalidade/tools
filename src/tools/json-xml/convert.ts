// JSON ⇄ XML with the common "@attribute" / "#text" convention:
//   <buku id="7">Laut<tag>a</tag><tag>b</tag></buku>
//   ⇄ { "buku": { "@id": "7", "#text": "Laut", "tag": ["a", "b"] } }
// Repeated child elements become an array; an element with only text becomes
// a string. XML is read with the browser's DOMParser (no entities fetched).

import { tr } from '@/lib/i18n'

type Json = string | number | boolean | null | Json[] | { [k: string]: Json }

function elementToJson(el: Element, typed: boolean): Json {
  const out: Record<string, Json> = {}
  for (const a of Array.from(el.attributes)) out['@' + a.name] = typed ? typedValue(a.value) : a.value
  let text = ''
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const child = node as Element
      const v = elementToJson(child, typed)
      const k = child.nodeName
      if (k in out) out[k] = Array.isArray(out[k]) ? [...(out[k] as Json[]), v] : [out[k], v]
      else out[k] = v
    } else if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) text += node.nodeValue ?? ''
  }
  const trimmed = text.trim()
  if (!Object.keys(out).length) return trimmed === '' ? null : typed ? typedValue(trimmed) : trimmed
  if (trimmed) out['#text'] = typed ? typedValue(trimmed) : trimmed
  return out
}

/** "12" → 12, "true" → true; "0812" and "1e5" stay text (likely codes, not numbers). */
function typedValue(s: string): Json {
  if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(s)) return Number(s)
  if (s === 'true' || s === 'false') return s === 'true'
  return s
}

export function xmlToJson(xml: string, { typed, indent }: { typed: boolean; indent: number }) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const err = doc.querySelector('parsererror')
  if (err) throw new Error(tr('XML tidak valid: ', 'Invalid XML: ') + (err.textContent ?? '').split('\n').find((l) => l.trim())?.trim())
  const root = doc.documentElement
  return JSON.stringify({ [root.nodeName]: elementToJson(root, typed) }, null, indent || undefined)
}

const esc = (s: string, attr = false) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(attr ? /"/g : /(?!)/g, '&quot;')

/** XML names: letters, digits, _ - . ; must not start with a digit, dash or dot. */
function xmlName(k: string) {
  const n = k.replace(/[^\p{L}\p{N}_.-]/gu, '_')
  return /^[\p{L}_]/u.test(n) ? n : '_' + n
}

function toXml(name: string, value: Json, pad: string, nl: string, depth: number): string {
  const ind = pad.repeat(depth)
  if (Array.isArray(value)) return value.map((v) => toXml(name, v, pad, nl, depth)).join('')
  const tag = xmlName(name)
  if (value === null) return `${ind}<${tag}/>${nl}`
  if (typeof value !== 'object') return `${ind}<${tag}>${esc(String(value))}</${tag}>${nl}`
  const attrs = Object.entries(value)
    .filter(([k]) => k.startsWith('@'))
    .map(([k, v]) => ` ${xmlName(k.slice(1))}="${esc(String(v ?? ''), true)}"`)
    .join('')
  const text = '#text' in value ? esc(String(value['#text'] ?? '')) : ''
  const kids = Object.entries(value).filter(([k]) => !k.startsWith('@') && k !== '#text')
  if (!kids.length) return text ? `${ind}<${tag}${attrs}>${text}</${tag}>${nl}` : `${ind}<${tag}${attrs}/>${nl}`
  const inner = kids.map(([k, v]) => toXml(k, v, pad, nl, depth + 1)).join('')
  return `${ind}<${tag}${attrs}>${nl}${text ? pad.repeat(depth + 1) + text + nl : ''}${inner}${ind}</${tag}>${nl}`
}

export function jsonToXml(json: string, { indent, root }: { indent: number; root: string }) {
  let data: Json
  try {
    data = JSON.parse(json)
  } catch (e) {
    throw new Error(tr('JSON tidak valid: ', 'Invalid JSON: ') + (e instanceof Error ? e.message : String(e)))
  }
  const pad = indent ? ' '.repeat(indent) : ''
  const nl = indent ? '\n' : ''
  // One top-level key that is not an array: that key is the root element.
  const single =
    data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 1 && !Array.isArray(Object.values(data)[0])
  const body = single
    ? toXml(Object.keys(data as object)[0], Object.values(data as object)[0] as Json, pad, nl, 0)
    : toXml(root || 'root', Array.isArray(data) ? { item: data } : data, pad, nl, 0)
  return `<?xml version="1.0" encoding="UTF-8"?>${nl || '\n'}${body}`.trimEnd() + '\n'
}
