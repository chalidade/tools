// Pure table operations for olah-excel: every step takes a table and returns a
// new one (never changes the input), so steps can be previewed and undone by
// keeping the earlier tables. No DOM and no libraries — checkable with node.

import type { Table, Value } from '../merge-excel/table'

export type Step =
  | { op: 'dedupe'; cols: number[]; ignoreCase: boolean }
  | { op: 'tidy'; cols: number[] }
  | { op: 'case'; cols: number[]; mode: 'upper' | 'lower' | 'title' }
  | { op: 'phone'; cols: number[]; to: '08' | '62' | '+62' }
  | { op: 'text'; cols: number[] }
  | { op: 'split'; col: number; sep: string; parts: number }
  | { op: 'join'; cols: number[]; sep: string; name: string }
  | { op: 'fill'; cols: number[]; mode: 'value' | 'above'; value: string }
  | { op: 'filter'; col: number; test: FilterTest; value: string; keep: boolean }
  | { op: 'lookup'; col: number; other: Table; otherCol: number; bring: number[]; inner: boolean }

export type FilterTest = 'contains' | 'equals' | 'starts' | 'empty' | 'gt' | 'lt'

export interface Outcome {
  table: Table
  /** Counts for the note shown next to the step: rows removed, cells changed, rows not matched… */
  changed: number
  /** Lookup only: the rows (as first-table values) that found no match. */
  unmatched?: Value[][]
}

const isBlank = (v: Value | undefined) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '')

/** A cell as text; whole numbers print in full (no 1.23457E+15) and dates as YYYY-MM-DD. */
export function asText(v: Value | undefined): string {
  if (v === null || v === undefined) return ''
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v === 'number') {
    if (Number.isInteger(v) && Math.abs(v) < 1e21) return BigInt(v).toString()
    return String(Math.round(v * 1e9) / 1e9)
  }
  return String(v)
}

const same = (a: Value | undefined, b: Value | undefined) => asText(a) === asText(b)

function mapCols(t: Table, cols: number[], fn: (v: Value, row: Value[]) => Value): Outcome {
  let changed = 0
  const set = new Set(cols)
  const rows = t.rows.map((r) =>
    r.map((v, i) => {
      if (!set.has(i)) return v
      const n = fn(v, r)
      if (!same(n, v) || typeof n !== typeof v) changed++
      return n
    }),
  )
  return { table: { ...t, rows }, changed }
}

export function tidySpaces(s: string): string {
  return s.replace(/[\u00a0\u200b]/g, ' ').replace(/\s+/g, ' ').trim()
}

export function titleCase(s: string): string {
  return s.toLowerCase().replace(/(^|[\s\-/'.(])(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase())
}

/** Indonesian mobile/phone number in one of three notations; anything that is not a number is returned as is. */
export function formatPhone(raw: string, to: '08' | '62' | '+62'): string {
  const s = raw.trim()
  if (!s) return raw
  if (!/^[+\d][\d\s().-]*$/.test(s)) return raw
  let d = s.replace(/\D/g, '')
  if (d.startsWith('0062')) d = d.slice(2)
  if (d.startsWith('62')) d = d.slice(2)
  else if (d.startsWith('0')) d = d.slice(1)
  else if (!d.startsWith('8') && !s.startsWith('+')) return raw
  if (d.length < 8 || d.length > 13) return raw
  return to === '08' ? '0' + d : to === '62' ? '62' + d : '+62' + d
}

export function applyStep(t: Table, s: Step): Outcome {
  switch (s.op) {
    case 'tidy':
      return mapCols(t, s.cols, (v) => (typeof v === 'string' ? tidySpaces(v) : v))
    case 'case':
      return mapCols(t, s.cols, (v) => {
        if (typeof v !== 'string') return v
        return s.mode === 'upper' ? v.toUpperCase() : s.mode === 'lower' ? v.toLowerCase() : titleCase(v)
      })
    case 'phone':
      return mapCols(t, s.cols, (v) => (isBlank(v) ? v : formatPhone(asText(v), s.to)))
    case 'text':
      return mapCols(t, s.cols, (v) => (v === null ? v : asText(v)))
    case 'dedupe': {
      const seen = new Set<string>()
      const rows: Value[][] = []
      for (const r of t.rows) {
        const key = s.cols.map((c) => (s.ignoreCase ? asText(r[c]).trim().toLowerCase() : asText(r[c]).trim())).join('\u0001')
        if (s.cols.every((c) => isBlank(r[c]))) {
          rows.push(r)
          continue
        }
        if (seen.has(key)) continue
        seen.add(key)
        rows.push(r)
      }
      return { table: { ...t, rows }, changed: t.rows.length - rows.length }
    }
    case 'split': {
      const parts = Math.max(2, Math.min(s.parts, 12))
      const sep = s.sep === '' ? ' ' : s.sep
      const base = t.headers[s.col]
      const names = Array.from({ length: parts }, (_, i) => `${base} ${i + 1}`)
      let changed = 0
      const rows = t.rows.map((r) => {
        const text = asText(r[s.col])
        const bits = text.trim() === '' ? [] : sep === ' ' ? text.trim().split(/\s+/) : text.split(sep)
        // Extra pieces stay together in the last column.
        const out: Value[] = Array.from({ length: parts }, (_, i) => {
          if (i < parts - 1) return bits[i]?.trim() ?? null
          return bits.length >= parts ? bits.slice(parts - 1).join(sep).trim() : null
        })
        if (bits.length > 1) changed++
        return [...r.slice(0, s.col + 1), ...out, ...r.slice(s.col + 1)]
      })
      const headers = [...t.headers.slice(0, s.col + 1), ...names, ...t.headers.slice(s.col + 1)]
      return { table: { ...t, headers, rows }, changed }
    }
    case 'join': {
      const last = Math.max(...s.cols)
      const rows = t.rows.map((r) => {
        const v = s.cols.map((c) => asText(r[c]).trim()).filter((x) => x !== '').join(s.sep)
        return [...r.slice(0, last + 1), v === '' ? null : v, ...r.slice(last + 1)]
      })
      const headers = [...t.headers.slice(0, last + 1), s.name || t.headers[s.cols[0]], ...t.headers.slice(last + 1)]
      return { table: { ...t, headers, rows }, changed: rows.length }
    }
    case 'fill': {
      let changed = 0
      const set = new Set(s.cols)
      const last: Record<number, Value> = {}
      const rows = t.rows.map((r) =>
        r.map((v, i) => {
          if (!set.has(i)) return v
          if (!isBlank(v)) {
            last[i] = v
            return v
          }
          const n = s.mode === 'above' ? (last[i] ?? null) : s.value
          if (n !== null && !isBlank(n)) changed++
          return n === '' ? null : n
        }),
      )
      return { table: { ...t, rows }, changed }
    }
    case 'filter': {
      const needle = s.value.trim().toLowerCase()
      const num = Number(s.value.replace(',', '.'))
      const matches = (v: Value | undefined) => {
        const text = asText(v).trim().toLowerCase()
        switch (s.test) {
          case 'contains': return text.includes(needle)
          case 'equals': return text === needle
          case 'starts': return text.startsWith(needle)
          case 'empty': return isBlank(v)
          case 'gt': return typeof v !== 'boolean' && !isBlank(v) && Number(asText(v).replace(',', '.')) > num
          case 'lt': return typeof v !== 'boolean' && !isBlank(v) && Number(asText(v).replace(',', '.')) < num
        }
      }
      const rows = t.rows.filter((r) => matches(r[s.col]) === s.keep)
      return { table: { ...t, rows }, changed: t.rows.length - rows.length }
    }
    case 'lookup': {
      const key = (v: Value | undefined) => tidySpaces(asText(v)).toLowerCase()
      const index = new Map<string, Value[]>()
      for (const r of s.other.rows) {
        const k = key(r[s.otherCol])
        if (k !== '' && !index.has(k)) index.set(k, r)
      }
      const used = new Set(t.headers.map((h) => h.toLowerCase()))
      const names = s.bring.map((c) => {
        let n = s.other.headers[c]
        for (let i = 2; used.has(n.toLowerCase()); i++) n = `${s.other.headers[c]} (${i})`
        used.add(n.toLowerCase())
        return n
      })
      const rows: Value[][] = []
      const unmatched: Value[][] = []
      for (const r of t.rows) {
        const hit = index.get(key(r[s.col]))
        if (!hit) {
          unmatched.push(r)
          if (s.inner) continue
        }
        rows.push([...r, ...s.bring.map((c) => (hit ? hit[c] ?? null : null))])
      }
      return { table: { ...t, headers: [...t.headers, ...names], rows }, changed: t.rows.length - unmatched.length, unmatched }
    }
  }
}
