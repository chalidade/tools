// Task boards (Jira/Trello style), kept as synced records (`@/lib/sync`):
// one record per board (name, code prefix, columns, labels) and one per card,
// so two devices editing different cards never overwrite each other. Card
// order inside a column is a fractional `rank`, so a move rewrites one card.

import { collection } from '@/lib/sync'

export type Priority = 'highest' | 'high' | 'medium' | 'low'
export type CardType = 'task' | 'bug' | 'story'

export interface Column {
  id: string
  name: string
  /** Work-in-progress limit; 0 = none. */
  limit: number
  /** Cards here count as finished (never overdue). */
  done: boolean
}

export interface Label {
  id: string
  name: string
  color: string
}

export interface Board {
  id: string
  createdAt: number
  name: string
  /** "TB" → cards are TB-1, TB-2… */
  prefix: string
  columns: Column[]
  labels: Label[]
}

export interface CheckItem {
  id: string
  text: string
  done: boolean
}

export interface Card {
  id: string
  boardId: string
  num: number
  colId: string
  rank: number
  title: string
  desc: string
  type: CardType
  priority: Priority
  labels: string[]
  assignee: string
  /** "YYYY-MM-DD" or "". */
  due: string
  checklist: CheckItem[]
  createdAt: number
  updatedAt: number
}

export const boards = collection<Board>('papan-tugas:board')
export const cards = collection<Card>('papan-tugas:card')

export const newId = () => {
  const b = crypto.getRandomValues(new Uint8Array(9))
  return Array.from(b, (x) => x.toString(36).padStart(2, '0'))
    .join('')
    .slice(0, 14)
}

export const LABEL_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b']

export const PRIORITIES: { value: Priority; label: [string, string]; color: string }[] = [
  { value: 'highest', label: ['Mendesak', 'Highest'], color: '#ef4444' },
  { value: 'high', label: ['Tinggi', 'High'], color: '#f97316' },
  { value: 'medium', label: ['Sedang', 'Medium'], color: '#eab308' },
  { value: 'low', label: ['Rendah', 'Low'], color: '#3b82f6' },
]

export const TYPES: { value: CardType; label: [string, string] }[] = [
  { value: 'task', label: ['Tugas', 'Task'] },
  { value: 'bug', label: ['Bug', 'Bug'] },
  { value: 'story', label: ['Cerita', 'Story'] },
]

export function newBoard(name: string, prefix: string, t: (id: string, en: string) => string): Board {
  const col = (n: string, done = false): Column => ({ id: newId(), name: n, limit: 0, done })
  return {
    id: newId(),
    createdAt: Date.now(),
    name,
    prefix: cleanPrefix(prefix) || 'TB',
    columns: [col(t('Akan dikerjakan', 'To do')), col(t('Sedang dikerjakan', 'In progress')), col(t('Review', 'Review')), col(t('Selesai', 'Done'), true)],
    labels: [
      { id: newId(), name: t('Penting', 'Important'), color: LABEL_COLORS[0] },
      { id: newId(), name: 'Frontend', color: LABEL_COLORS[5] },
      { id: newId(), name: 'Backend', color: LABEL_COLORS[6] },
    ],
  }
}

export const cleanPrefix = (s: string) =>
  s
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6)

/** A prefix from a board name: "Toko Online" → "TO", "Skripsi" → "SKR". */
export function prefixFrom(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) return cleanPrefix(words.map((w) => w[0]).join('')).slice(0, 4)
  return cleanPrefix(words[0] ?? '').slice(0, 3)
}

export const code = (b: Board, c: Card) => `${b.prefix}-${c.num}`

export const byRank = (a: Card, b: Card) => a.rank - b.rank || a.createdAt - b.createdAt

/** Rank for a card dropped between `before` and `after` (either may be missing). */
export function rankBetween(before?: Card, after?: Card) {
  if (before && after) return (before.rank + after.rank) / 2
  if (before) return before.rank + 1
  if (after) return after.rank - 1
  return 0
}

/** Ranks closer than this are respread before they run out of float precision. */
export const needsRespread = (before?: Card, after?: Card) => !!before && !!after && Math.abs(after.rank - before.rank) < 1e-6

export function nextNum(all: Card[], boardId: string) {
  let n = 0
  for (const c of all) if (c.boardId === boardId && c.num > n) n = c.num
  return n + 1
}

/**
 * Two devices offline can both create card 13. Every device sees the same
 * cards after a sync and renumbers the later duplicates the same way, so the
 * fix converges without coordination.
 */
export function duplicateFixes(all: Card[], boardId: string): Card[] {
  const mine = all.filter((c) => c.boardId === boardId).sort((a, b) => a.num - b.num || a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1))
  let max = mine.reduce((m, c) => Math.max(m, c.num), 0)
  const seen = new Set<number>()
  const out: Card[] = []
  for (const c of mine) {
    if (seen.has(c.num)) out.push({ ...c, num: ++max })
    else seen.add(c.num)
  }
  return out
}

export function isOverdue(c: Card, b: Board, today: string) {
  if (!c.due || c.due >= today) return false
  return !b.columns.find((x) => x.id === c.colId)?.done
}

export interface Filter {
  q: string
  assignee: string
  label: string
  priority: Priority | ''
  overdue: boolean
}

export const emptyFilter: Filter = { q: '', assignee: '', label: '', priority: '', overdue: false }

export function matches(c: Card, b: Board, f: Filter, today: string) {
  if (f.assignee && (f.assignee === '-' ? c.assignee : c.assignee !== f.assignee)) return false
  if (f.label && !c.labels.includes(f.label)) return false
  if (f.priority && c.priority !== f.priority) return false
  if (f.overdue && !isOverdue(c, b, today)) return false
  const q = f.q.trim().toLowerCase()
  if (q) {
    const hay = `${code(b, c)} ${c.title} ${c.desc} ${c.assignee} ${c.checklist.map((x) => x.text).join(' ')}`.toLowerCase()
    if (!q.split(/\s+/).every((w) => hay.includes(w))) return false
  }
  return true
}

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

/** A stable color per person. */
export function personColor(name: string) {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return `hsl(${h % 360} 55% 45%)`
}
