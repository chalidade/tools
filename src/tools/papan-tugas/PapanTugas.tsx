import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Bookmark,
  Bug,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUp,
  Equal,
  FileSpreadsheet,
  Filter as FilterIcon,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Trash2,
  X,
} from 'lucide-react'
import { BackupBar } from '@/components/tool/BackupBar'
import { SyncPanel } from '@/components/tool/SyncPanel'
import { inputCls } from '@/components/tool/Form'
import { elementAt } from '@/lib/element-at'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { useCollection } from '@/lib/sync'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import {
  byRank,
  cleanPrefix,
  code,
  duplicateFixes,
  emptyFilter,
  initials,
  isOverdue,
  LABEL_COLORS,
  matches,
  needsRespread,
  newBoard,
  newId,
  nextNum,
  personColor,
  prefixFrom,
  PRIORITIES,
  rankBetween,
  TYPES,
  type Board,
  type Card,
  type CardType,
  type Column,
  type Filter,
  type Priority,
} from './board'
import { boards as boardStore, cards as cardStore } from './store'

const TOOL = 'papan-tugas'
const LAST_BOARD = 'papan-tugas:last-board'

type T = (id: string, en: string) => string

function lastBoard() {
  try {
    return localStorage.getItem(LAST_BOARD)
  } catch {
    return null
  }
}

export default function PapanTugas() {
  const t = useT()
  const [boards, boardsLoaded] = useCollection<Board>('papan-tugas:board')
  const [cards, cardsLoaded] = useCollection<Card>('papan-tugas:card')
  const [boardId, setBoardId] = useState<string | null>(lastBoard)
  const [creating, setCreating] = useState(false)
  const [settings, setSettings] = useState(false)
  const [openCard, setOpenCard] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>(emptyFilter)
  const [showFilter, setShowFilter] = useState(false)

  const sorted = useMemo(() => [...boards].sort((a, b) => a.createdAt - b.createdAt), [boards])
  const board = sorted.find((b) => b.id === boardId) ?? sorted[0]
  const boardCards = useMemo(() => (board ? cards.filter((c) => c.boardId === board.id) : []), [cards, board])
  const today = todayIso()

  useEffect(() => {
    try {
      if (board) localStorage.setItem(LAST_BOARD, board.id)
    } catch {
      // storage blocked
    }
  }, [board])

  // Same number created on two devices while offline: renumber the later one.
  useEffect(() => {
    if (!board) return
    const fixes = duplicateFixes(cards, board.id)
    if (fixes.length) void cardStore.putMany(fixes.map((c) => ({ id: c.id, v: c })))
  }, [cards, board])

  const saveBoard = (b: Board) => boardStore.put(b.id, b)
  const saveCard = (c: Card) => cardStore.put(c.id, { ...c, updatedAt: Date.now() })

  async function addCard(colId: string, title: string, open = false) {
    if (!board) return
    const inCol = boardCards.filter((c) => c.colId === colId).sort(byRank)
    const now = Date.now()
    const c: Card = {
      id: newId(),
      boardId: board.id,
      num: nextNum(cards, board.id),
      colId,
      rank: rankBetween(inCol[inCol.length - 1]),
      title,
      desc: '',
      type: 'task',
      priority: 'medium',
      labels: [],
      assignee: '',
      due: '',
      checklist: [],
      createdAt: now,
      updatedAt: now,
    }
    await cardStore.put(c.id, c)
    if (open) setOpenCard(c.id)
  }

  /** Puts `id` at `index` among the given (visible) cards of a column. */
  async function moveCard(id: string, colId: string, visible: Card[], index: number) {
    const card = cards.find((c) => c.id === id)
    if (!card) return
    const list = visible.filter((c) => c.id !== id)
    const before = list[index - 1]
    const after = list[index]
    if (needsRespread(before, after)) {
      const all = boardCards.filter((c) => c.colId === colId && c.id !== id).sort(byRank)
      const at = after ? all.findIndex((c) => c.id === after.id) : all.length
      all.splice(at < 0 ? all.length : at, 0, card)
      await cardStore.putMany(all.map((c, i) => ({ id: c.id, v: { ...c, colId, rank: i, updatedAt: c.id === id ? Date.now() : c.updatedAt } })))
      return
    }
    await saveCard({ ...card, colId, rank: rankBetween(before, after) })
  }

  if (!boardsLoaded || !cardsLoaded) return <div className="h-40 animate-pulse rounded-xl bg-muted/40" />

  const people = [...new Set(cards.filter((c) => c.boardId === board?.id && c.assignee).map((c) => c.assignee))].sort((a, b) => a.localeCompare(b))
  const shown = board ? boardCards.filter((c) => matches(c, board, filter, today)) : []
  const filtered = JSON.stringify(filter) !== JSON.stringify(emptyFilter)
  const overdue = board ? boardCards.filter((c) => isOverdue(c, board, today)).length : 0
  const current = cards.find((c) => c.id === openCard)

  return (
    <div className="space-y-4">
      {board ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={board.id}
              onChange={(e) => {
                setBoardId(e.target.value)
                setFilter(emptyFilter)
              }}
              aria-label={t('Papan', 'Board')}
              className="min-w-0 max-w-[60vw] rounded-xl border bg-background px-3 py-2 text-sm font-semibold"
            >
              {sorted.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.prefix})
                </option>
              ))}
            </select>
            <IconBtn label={t('Papan baru', 'New board')} onClick={() => setCreating(true)}>
              <Plus className="size-4" />
            </IconBtn>
            <IconBtn label={t('Pengaturan papan', 'Board settings')} onClick={() => setSettings(true)}>
              <Settings2 className="size-4" />
            </IconBtn>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => void addCard(board.columns[0]?.id, '', true)}
              disabled={!board.columns.length}
              className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              <Plus className="size-4" /> {t('Kartu', 'Card')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 basis-48">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={filter.q}
                onChange={(e) => setFilter({ ...filter, q: e.target.value })}
                placeholder={t(`Cari judul, kode ${board.prefix}-…`, `Search title, ${board.prefix}-… code`)}
                className={cn(inputCls, 'py-1.5 pl-9 text-sm')}
              />
            </label>
            <button
              type="button"
              onClick={() => setShowFilter((v) => !v)}
              className={cn('inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-sm hover:bg-muted', (showFilter || filtered) && 'border-brand-2')}
            >
              <FilterIcon className="size-4" /> {t('Filter', 'Filter')}
            </button>
            {overdue > 0 && (
              <button
                type="button"
                onClick={() => setFilter({ ...filter, overdue: !filter.overdue })}
                className={cn('rounded-xl border px-3 py-1.5 text-sm text-red-600 hover:bg-muted', filter.overdue && 'border-red-500 bg-red-500/10')}
              >
                {t(`${overdue} lewat tenggat`, `${overdue} overdue`)}
              </button>
            )}
            {filtered && (
              <button type="button" onClick={() => setFilter(emptyFilter)} className="text-xs text-muted-foreground underline">
                {t('Hapus filter', 'Clear filters')}
              </button>
            )}
          </div>
          {showFilter && (
            <div className="grid gap-2 rounded-xl border p-3 sm:grid-cols-3">
              <Select label={t('Penanggung jawab', 'Assignee')} value={filter.assignee} onChange={(v) => setFilter({ ...filter, assignee: v })}>
                <option value="">{t('Semua', 'Anyone')}</option>
                <option value="-">{t('Belum ada', 'Unassigned')}</option>
                {people.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
              <Select label={t('Label', 'Label')} value={filter.label} onChange={(v) => setFilter({ ...filter, label: v })}>
                <option value="">{t('Semua', 'Any')}</option>
                {board.labels.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </Select>
              <Select label={t('Prioritas', 'Priority')} value={filter.priority} onChange={(v) => setFilter({ ...filter, priority: v as Priority | '' })}>
                <option value="">{t('Semua', 'Any')}</option>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {t(...p.label)}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <BoardView board={board} cards={shown} allCards={boardCards} today={today} onOpen={setOpenCard} onAdd={addCard} onMove={moveCard} onSaveBoard={saveBoard} />
        </>
      ) : (
        <div className="rounded-xl border border-dashed p-6 text-center">
          <p className="font-semibold">{t('Belum ada papan', 'No boards yet')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t('Buat papan untuk proyek, kerjaan kantor, skripsi, atau tugas rumah.', 'Make a board for a project, work, a thesis or chores.')}</p>
          <button type="button" onClick={() => setCreating(true)} className="mt-4 inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <Plus className="size-4" /> {t('Buat papan', 'Create a board')}
          </button>
        </div>
      )}

      {creating && (
        <NewBoard
          onCancel={() => setCreating(false)}
          onCreate={async (b) => {
            await saveBoard(b)
            setBoardId(b.id)
            setFilter(emptyFilter)
            setCreating(false)
          }}
        />
      )}
      {settings && board && (
        <BoardSettings
          board={board}
          cardCount={boardCards.length}
          onClose={() => setSettings(false)}
          onSave={saveBoard}
          onDelete={async () => {
            await cardStore.remove(...boardCards.map((c) => c.id))
            await boardStore.remove(board.id)
            setSettings(false)
            setBoardId(sorted.find((b) => b.id !== board.id)?.id ?? null)
          }}
        />
      )}
      {current && board && (
        <CardDialog
          key={current.id}
          board={board}
          card={current}
          people={people}
          endRank={(colId) =>
            rankBetween(
              boardCards
                .filter((c) => c.colId === colId && c.id !== current.id)
                .sort(byRank)
                .at(-1),
            )
          }
          onClose={() => setOpenCard(null)}
          onSave={saveCard}
          onDelete={async () => {
            await cardStore.remove(current.id)
            setOpenCard(null)
          }}
        />
      )}

      <SyncPanel toolName={t('Papan Tugas', 'Task Board')} />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!boards.length}
          onClick={() => void exportXlsx(sorted, cards, t)}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
        >
          <FileSpreadsheet className="size-4" /> {t('Ekspor Excel', 'Export to Excel')}
        </button>
      </div>
      <BackupBar
        tool={TOOL}
        hasData={boards.length > 0}
        getData={() => ({ boards, cards })}
        onRestore={async (d: { boards: Board[]; cards: Card[] }) => {
          if (!Array.isArray(d?.boards) || !Array.isArray(d?.cards)) throw new Error('bad backup')
          await cardStore.remove(...cards.map((c) => c.id))
          await boardStore.remove(...boards.map((b) => b.id))
          await boardStore.putMany(d.boards.map((b) => ({ id: b.id, v: b })))
          await cardStore.putMany(d.cards.map((c) => ({ id: c.id, v: c })))
        }}
      />
      <p className="text-xs text-muted-foreground">
        {t(
          'Data tersimpan di browser ini dan tetap bisa dipakai offline. Seret kartu untuk memindahkan (di HP: tekan dan tahan sebentar).',
          'Data is kept in this browser and works offline. Drag cards to move them (on a phone: press and hold for a moment).',
        )}
      </p>
    </div>
  )
}

async function exportXlsx(boards: Board[], cards: Card[], t: T) {
  const sheets = boards.map((b) => {
    const col = new Map(b.columns.map((c) => [c.id, c]))
    const lab = new Map(b.labels.map((l) => [l.id, l.name]))
    const order = new Map(b.columns.map((c, i) => [c.id, i]))
    const mine = cards.filter((c) => c.boardId === b.id).sort((x, y) => (order.get(x.colId) ?? 99) - (order.get(y.colId) ?? 99) || byRank(x, y))
    return {
      name: b.name.replace(/[\\/?*[\]:]/g, ' ') || b.prefix,
      rows: [
        [
          t('Kode', 'Key'),
          t('Judul', 'Title'),
          t('Kolom', 'Column'),
          t('Jenis', 'Type'),
          t('Prioritas', 'Priority'),
          t('Label', 'Labels'),
          t('Penanggung jawab', 'Assignee'),
          t('Tenggat', 'Due'),
          t('Checklist', 'Checklist'),
          t('Dibuat', 'Created'),
          t('Deskripsi', 'Description'),
        ],
        ...mine.map((c) => [
          code(b, c),
          c.title,
          col.get(c.colId)?.name ?? '',
          t(...TYPES.find((x) => x.value === c.type)!.label),
          t(...PRIORITIES.find((x) => x.value === c.priority)!.label),
          c.labels
            .map((l) => lab.get(l))
            .filter(Boolean)
            .join(', '),
          c.assignee,
          c.due ? new Date(`${c.due}T00:00:00`) : null,
          c.checklist.length ? `${c.checklist.filter((x) => x.done).length}/${c.checklist.length}` : '',
          new Date(c.createdAt),
          c.desc,
        ]),
      ],
    }
  })
  await saveXlsx(`papan-tugas-${todayIso()}.xlsx`, sheets)
}

// ---------------------------------------------------------------- board + drag and drop

interface Drag {
  id: string
  x: number
  y: number
  dx: number
  dy: number
  w: number
}

function BoardView({
  board,
  cards,
  allCards,
  today,
  onOpen,
  onAdd,
  onMove,
  onSaveBoard,
}: {
  board: Board
  cards: Card[]
  allCards: Card[]
  today: string
  onOpen: (id: string) => void
  onAdd: (colId: string, title: string) => Promise<void>
  onMove: (id: string, colId: string, visible: Card[], index: number) => Promise<void>
  onSaveBoard: (b: Board) => Promise<void>
}) {
  const t = useT()
  const scroller = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [target, setTarget] = useState<{ col: string; index: number } | null>(null)
  const live = useRef<{ drag: Drag | null; target: typeof target; pointer: { x: number; y: number } }>({ drag: null, target: null, pointer: { x: 0, y: 0 } })
  const suppressClick = useRef(false)

  // Once a touch drag has started, the page must not scroll under the finger.
  // The listener has to exist before the touch begins: Chrome decides at
  // touchstart whether touchmove can be cancelled at all.
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const block = (ev: TouchEvent) => {
      if (live.current.drag) ev.preventDefault()
    }
    el.addEventListener('touchmove', block, { passive: false })
    return () => el.removeEventListener('touchmove', block)
  }, [])
  const byCol = useMemo(() => {
    const m = new Map<string, Card[]>()
    for (const c of board.columns) m.set(c.id, [])
    for (const c of [...cards].sort(byRank)) (m.get(c.colId) ?? m.get(board.columns[0]?.id))?.push(c)
    return m
  }, [cards, board.columns])
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of allCards) m.set(c.colId, (m.get(c.colId) ?? 0) + 1)
    return m
  }, [allCards])

  function locate(x: number, y: number, dragId: string) {
    const colEl = elementAt(x, y)?.closest<HTMLElement>('[data-col]')
    if (!colEl) return null
    const nodes = [...colEl.querySelectorAll<HTMLElement>('[data-card]')].filter((n) => n.dataset.card !== dragId)
    let index = nodes.findIndex((n) => {
      const r = n.getBoundingClientRect()
      return y < r.top + r.height / 2
    })
    if (index < 0) index = nodes.length
    return { col: colEl.dataset.col!, index }
  }

  function startPointer(e: React.PointerEvent<HTMLElement>, card: Card) {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button:not([data-card]),input,select,textarea')) return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const touch = e.pointerType !== 'mouse'
    const sx = e.clientX
    const sy = e.clientY
    const pid = e.pointerId
    let started = false
    let timer = 0
    let raf = 0
    live.current.pointer = { x: sx, y: sy }

    const begin = () => {
      started = true
      navigator.vibrate?.(12)
      const d = { id: card.id, x: live.current.pointer.x, y: live.current.pointer.y, dx: sx - rect.left, dy: sy - rect.top, w: rect.width }
      live.current.drag = d
      setDrag(d)
      document.body.style.userSelect = 'none'
      const step = () => {
        const { x, y } = live.current.pointer
        const sc = scroller.current
        if (sc) {
          const r = sc.getBoundingClientRect()
          if (x < r.left + 48) sc.scrollLeft -= 14
          else if (x > r.right - 48) sc.scrollLeft += 14
        }
        if (y < 64) window.scrollBy(0, -14)
        else if (y > window.innerHeight - 64) window.scrollBy(0, 14)
        const tg = locate(x, y, card.id)
        if (tg && (tg.col !== live.current.target?.col || tg.index !== live.current.target?.index)) {
          live.current.target = tg
          setTarget(tg)
        }
        raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return
      live.current.pointer = { x: ev.clientX, y: ev.clientY }
      const dist = Math.hypot(ev.clientX - sx, ev.clientY - sy)
      if (!started) {
        if (touch && dist > 8) return end(false)
        if (!touch && dist > 5) begin()
        return
      }
      const d = { ...live.current.drag!, x: ev.clientX, y: ev.clientY }
      live.current.drag = d
      setDrag(d)
    }
    const end = (drop: boolean) => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      document.body.style.userSelect = ''
      if (started) {
        suppressClick.current = true
        window.setTimeout(() => (suppressClick.current = false), 50)
        const tg = live.current.target ?? locate(live.current.pointer.x, live.current.pointer.y, card.id)
        if (drop && tg) void onMove(card.id, tg.col, byCol.get(tg.col) ?? [], tg.index)
      }
      live.current = { drag: null, target: null, pointer: live.current.pointer }
      setDrag(null)
      setTarget(null)
    }
    const up = (ev: PointerEvent) => ev.pointerId === pid && end(true)
    const cancel = (ev: PointerEvent) => ev.pointerId === pid && end(false)

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    if (touch) timer = window.setTimeout(begin, 260)
  }

  const dragged = drag ? cards.find((c) => c.id === drag.id) : undefined

  const moveColumn = (i: number, by: number) => {
    const cols = [...board.columns]
    const j = i + by
    if (j < 0 || j >= cols.length) return
    ;[cols[i], cols[j]] = [cols[j], cols[i]]
    void onSaveBoard({ ...board, columns: cols })
  }

  return (
    <>
      <div ref={scroller} className="-mx-4 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-4 pb-3 sm:snap-none">
        {board.columns.map((col, i) => {
          // The dragged card stays in the DOM (hidden): a touch whose target
          // element is removed stops delivering touchmove, and the page scrolls.
          const full = byCol.get(col.id) ?? []
          const list = full.filter((c) => c.id !== drag?.id)
          let slot = 0
          const n = counts.get(col.id) ?? 0
          return (
            <section key={col.id} data-col={col.id} className={cn('w-[82vw] max-w-[19rem] shrink-0 snap-start rounded-xl border bg-muted/40 p-2 sm:w-72', target?.col === col.id && 'border-brand-2')}>
              <ColumnHeader
                col={col}
                count={n}
                first={i === 0}
                last={i === board.columns.length - 1}
                onChange={(c) => void onSaveBoard({ ...board, columns: board.columns.map((x) => (x.id === c.id ? c : x)) })}
                onMove={(by) => moveColumn(i, by)}
                onDelete={() => {
                  const others = board.columns.filter((x) => x.id !== col.id)
                  if (n > 0) {
                    if (!others.length) return window.alert(t('Kolom terakhir tidak bisa dihapus selama masih ada kartu.', 'The last column cannot be deleted while it has cards.'))
                    if (!window.confirm(t(`Hapus kolom "${col.name}"? ${n} kartunya dipindah ke "${others[0].name}".`, `Delete column "${col.name}"? Its ${n} cards move to "${others[0].name}".`)))
                      return
                    const dest = allCards
                      .filter((c) => c.colId === others[0].id)
                      .sort(byRank)
                      .at(-1)
                    let r = dest ? dest.rank : 0
                    void cardStore.putMany(
                      allCards
                        .filter((c) => c.colId === col.id)
                        .sort(byRank)
                        .map((c) => ({ id: c.id, v: { ...c, colId: others[0].id, rank: ++r, updatedAt: Date.now() } })),
                    )
                  }
                  void onSaveBoard({ ...board, columns: others })
                }}
              />
              <div className="min-h-12 space-y-2">
                {full.map((c) => {
                  const hidden = c.id === drag?.id
                  const idx = hidden ? -1 : slot++
                  return (
                    <div key={c.id} className={cn(hidden && 'hidden')}>
                      {target?.col === col.id && target.index === idx && <Placeholder />}
                      <CardTile
                        board={board}
                        card={c}
                        today={today}
                        onPointerDown={(e) => startPointer(e, c)}
                        onOpen={() => {
                          if (!suppressClick.current) onOpen(c.id)
                        }}
                      />
                    </div>
                  )
                })}
                {target?.col === col.id && target.index >= list.length && <Placeholder />}
              </div>
              <QuickAdd onAdd={(title) => onAdd(col.id, title)} />
            </section>
          )
        })}
        <AddColumn onAdd={(name) => void onSaveBoard({ ...board, columns: [...board.columns, { id: newId(), name, limit: 0, done: false }] })} />
      </div>
      {drag && dragged && (
        <div className="pointer-events-none fixed left-0 top-0 z-50" style={{ width: drag.w, transform: `translate(${drag.x - drag.dx}px, ${drag.y - drag.dy}px) rotate(2deg)` }}>
          <CardTile board={board} card={dragged} today={today} lifted />
        </div>
      )}
    </>
  )
}

const Placeholder = () => <div className="mb-2 h-14 rounded-lg border-2 border-dashed border-brand-2/70 bg-background/40" />

const TYPE_ICON: Record<CardType, ReactNode> = {
  task: <CheckSquare className="size-3.5 text-sky-500" />,
  bug: <Bug className="size-3.5 text-red-500" />,
  story: <Bookmark className="size-3.5 text-green-500" />,
}

function PriorityIcon({ p }: { p: Priority }) {
  const t = useT()
  const meta = PRIORITIES.find((x) => x.value === p)!
  const Icon = p === 'highest' ? ChevronsUp : p === 'high' ? ChevronUp : p === 'medium' ? Equal : ChevronDown
  return (
    <span title={t(...meta.label)}>
      <Icon className="size-4" style={{ color: meta.color }} aria-label={t(...meta.label)} />
    </span>
  )
}

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span title={name} className={cn('inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white', className)} style={{ background: personColor(name) }}>
      {initials(name)}
    </span>
  )
}

function dueLabel(due: string) {
  return new Date(`${due}T00:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
}

function CardTile({
  board,
  card,
  today,
  onPointerDown,
  onOpen,
  lifted,
}: {
  board: Board
  card: Card
  today: string
  onPointerDown?: (e: React.PointerEvent<HTMLElement>) => void
  onOpen?: () => void
  lifted?: boolean
}) {
  const t = useT()
  const done = card.checklist.filter((x) => x.done).length
  const overdue = isOverdue(card, board, today)
  const inDone = board.columns.find((c) => c.id === card.colId)?.done
  const labels = card.labels.map((id) => board.labels.find((l) => l.id === id)).filter((l) => !!l)
  return (
    <button
      type="button"
      data-card={card.id}
      onPointerDown={onPointerDown}
      onClick={onOpen}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        'block w-full touch-manipulation select-none rounded-lg border bg-card p-2.5 text-left text-sm shadow-sm [-webkit-touch-callout:none] hover:border-brand-2/60',
        lifted && 'border-brand-2 shadow-xl',
      )}
    >
      {labels.length > 0 && (
        <span className="mb-1.5 flex flex-wrap gap-1">
          {labels.map((l) => (
            <span key={l.id} className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-white" style={{ background: l.color }}>
              {l.name}
            </span>
          ))}
        </span>
      )}
      <span className={cn('block break-words', inDone && 'text-muted-foreground line-through decoration-1')}>
        {card.title || <em className="text-muted-foreground">{t('(tanpa judul)', '(untitled)')}</em>}
      </span>
      <span className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        {TYPE_ICON[card.type]}
        <span className="font-mono">{code(board, card)}</span>
        {card.due && (
          <span className={cn('inline-flex items-center gap-0.5 rounded px-1', overdue && 'bg-red-500/15 text-red-600')}>
            <CalendarDays className="size-3" /> {dueLabel(card.due)}
          </span>
        )}
        {card.checklist.length > 0 && (
          <span className={cn('inline-flex items-center gap-0.5', done === card.checklist.length && 'text-brand-2')}>
            <Check className="size-3" /> {done}/{card.checklist.length}
          </span>
        )}
        <span className="flex-1" />
        <PriorityIcon p={card.priority} />
        {card.assignee && <Avatar name={card.assignee} />}
      </span>
    </button>
  )
}

function ColumnHeader({
  col,
  count,
  first,
  last,
  onChange,
  onMove,
  onDelete,
}: {
  col: Column
  count: number
  first: boolean
  last: boolean
  onChange: (c: Column) => void
  onMove: (by: number) => void
  onDelete: () => void
}) {
  const t = useT()
  const [editing, setEditing] = useState(false)
  const [menu, setMenu] = useState(false)
  const [name, setName] = useState(col.name)
  const over = col.limit > 0 && count > col.limit
  const commit = () => {
    setEditing(false)
    if (name.trim() && name.trim() !== col.name) onChange({ ...col, name: name.trim() })
    else setName(col.name)
  }
  return (
    <div className="relative mb-2 flex items-center gap-1 px-1">
      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'Escape') {
              setName(col.name)
              setEditing(false)
            }
          }}
          className="min-w-0 flex-1 rounded border bg-background px-1.5 py-0.5 text-sm font-semibold"
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="min-w-0 flex-1 truncate text-left font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          title={t('Ubah nama', 'Rename')}
        >
          {col.name}
          {col.done && <Check className="ml-1 inline size-3.5 text-brand-2" />}
        </button>
      )}
      <span className={cn('rounded-full px-2 text-xs tabular-nums text-muted-foreground', over && 'bg-red-500/15 font-semibold text-red-600')}>
        {count}
        {col.limit > 0 && `/${col.limit}`}
      </span>
      <button type="button" onClick={() => setMenu((v) => !v)} aria-label={t('Menu kolom', 'Column menu')} className="rounded p-1 hover:bg-muted">
        <MoreHorizontal className="size-4" />
      </button>
      {menu && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setMenu(false)} />
          <div className="absolute right-0 top-8 z-40 w-56 space-y-1 rounded-xl border bg-popover p-2 text-sm shadow-lg">
            <MenuItem onClick={() => (setMenu(false), setEditing(true))}>{t('Ubah nama', 'Rename')}</MenuItem>
            <label className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5">
              {t('Batas kartu (WIP)', 'WIP limit')}
              <input
                type="number"
                min={0}
                value={col.limit || ''}
                placeholder="–"
                onChange={(e) => onChange({ ...col, limit: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                className="w-16 rounded border bg-background px-1.5 py-0.5 text-right"
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5">
              {t('Kolom selesai', 'Done column')}
              <input type="checkbox" checked={col.done} onChange={(e) => onChange({ ...col, done: e.target.checked })} />
            </label>
            <div className="flex gap-1">
              <MenuItem disabled={first} onClick={() => onMove(-1)}>
                <ChevronLeft className="size-4" /> {t('Geser', 'Move')}
              </MenuItem>
              <MenuItem disabled={last} onClick={() => onMove(1)}>
                {t('Geser', 'Move')} <ChevronRight className="size-4" />
              </MenuItem>
            </div>
            <MenuItem danger onClick={() => (setMenu(false), onDelete())}>
              <Trash2 className="size-4" /> {t('Hapus kolom', 'Delete column')}
            </MenuItem>
          </div>
        </>
      )}
    </div>
  )
}

function MenuItem({ children, onClick, disabled, danger }: { children: ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn('flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left hover:bg-muted disabled:opacity-40', danger && 'text-red-600')}
    >
      {children}
    </button>
  )
}

function QuickAdd({ onAdd }: { onAdd: (title: string) => Promise<void> }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 flex w-full items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted">
        <Plus className="size-4" /> {t('Tambah kartu', 'Add a card')}
      </button>
    )
  return (
    <form
      className="mt-2 space-y-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!title.trim()) return
        void onAdd(title.trim())
        setTitle('')
      }}
    >
      <textarea
        autoFocus
        rows={2}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            e.currentTarget.form?.requestSubmit()
          }
          if (e.key === 'Escape') setOpen(false)
        }}
        placeholder={t('Judul kartu…', 'Card title…')}
        className="w-full resize-none rounded-lg border bg-background p-2 text-sm"
      />
      <div className="flex gap-2">
        <button type="submit" className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
          {t('Tambah', 'Add')}
        </button>
        <button type="button" onClick={() => (setOpen(false), setTitle(''))} className="rounded-lg px-3 py-1.5 text-sm hover:bg-muted">
          {t('Batal', 'Cancel')}
        </button>
      </div>
    </form>
  )
}

function AddColumn({ onAdd }: { onAdd: (name: string) => void }) {
  const t = useT()
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex w-60 shrink-0 snap-start items-center gap-1 rounded-xl border border-dashed p-3 text-sm text-muted-foreground hover:bg-muted">
        <Plus className="size-4" /> {t('Tambah kolom', 'Add column')}
      </button>
    )
  return (
    <form
      className="w-60 shrink-0 snap-start space-y-2 rounded-xl border p-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) onAdd(name.trim())
        setName('')
        setOpen(false)
      }}
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t('Nama kolom', 'Column name')}
        className={cn(inputCls, 'py-1.5 text-sm')}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      />
      <div className="flex gap-2">
        <button type="submit" className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
          {t('Tambah', 'Add')}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-1.5 text-sm hover:bg-muted">
          {t('Batal', 'Cancel')}
        </button>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------- dialogs

function Modal({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  const t = useT()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border bg-background p-4 shadow-xl sm:rounded-2xl">
        <div className="mb-3 flex items-start gap-2">
          <div className="min-w-0 flex-1">{title}</div>
          <button type="button" onClick={onClose} aria-label={t('Tutup', 'Close')} className="rounded-md p-1 hover:bg-muted">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, 'py-1.5 text-sm')}>
        {children}
      </select>
    </label>
  )
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="rounded-xl border p-2 hover:bg-muted">
      {children}
    </button>
  )
}

function CardDialog({
  board,
  card,
  people,
  endRank,
  onClose,
  onSave,
  onDelete,
}: {
  board: Board
  card: Card
  people: string[]
  endRank: (colId: string) => number
  onClose: () => void
  onSave: (c: Card) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const t = useT()
  const [draft, setDraft] = useState(card)
  const [item, setItem] = useState('')
  const saved = useRef(card)
  const latest = useRef(draft)
  latest.current = draft

  // Saves shortly after typing stops, and on close.
  useEffect(() => {
    if (draft === saved.current) return
    const id = window.setTimeout(() => {
      saved.current = draft
      void onSave(draft)
    }, 400)
    return () => window.clearTimeout(id)
  }, [draft, onSave])
  const close = () => {
    if (latest.current !== saved.current) void onSave(latest.current)
    onClose()
  }
  const set = (p: Partial<Card>) => setDraft((d) => ({ ...d, ...p }))
  const done = draft.checklist.filter((x) => x.done).length

  return (
    <Modal
      onClose={close}
      title={
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {TYPE_ICON[draft.type]} <span className="font-mono">{code(board, draft)}</span>
        </span>
      }
    >
      <div className="space-y-4">
        <textarea
          autoFocus={!card.title}
          value={draft.title}
          onChange={(e) => set({ title: e.target.value.replace(/\n/g, ' ') })}
          rows={2}
          placeholder={t('Judul kartu', 'Card title')}
          className="w-full resize-none rounded-lg border-transparent bg-transparent px-1 text-lg font-semibold outline-none focus:border focus:border-input"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Select label={t('Kolom', 'Column')} value={draft.colId} onChange={(v) => set({ colId: v, rank: endRank(v) })}>
            {board.columns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select label={t('Prioritas', 'Priority')} value={draft.priority} onChange={(v) => set({ priority: v as Priority })}>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {t(...p.label)}
              </option>
            ))}
          </Select>
          <Select label={t('Jenis', 'Type')} value={draft.type} onChange={(v) => set({ type: v as CardType })}>
            {TYPES.map((p) => (
              <option key={p.value} value={p.value}>
                {t(...p.label)}
              </option>
            ))}
          </Select>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Penanggung jawab', 'Assignee')}
            <input list="papan-people" value={draft.assignee} onChange={(e) => set({ assignee: e.target.value })} placeholder={t('Nama', 'Name')} className={cn(inputCls, 'py-1.5 text-sm')} />
            <datalist id="papan-people">
              {people.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tenggat', 'Due date')}
            <input type="date" value={draft.due} onChange={(e) => set({ due: e.target.value })} className={cn(inputCls, 'py-1.5 text-sm')} />
          </label>
        </div>
        {board.labels.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t('Label', 'Labels')}</p>
            <div className="flex flex-wrap gap-1.5">
              {board.labels.map((l) => {
                const on = draft.labels.includes(l.id)
                return (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ labels: on ? draft.labels.filter((x) => x !== l.id) : [...draft.labels, l.id] })}
                    className={cn('rounded-md border-2 px-2 py-0.5 text-xs font-semibold', on ? 'text-white' : 'bg-transparent')}
                    style={on ? { background: l.color, borderColor: l.color } : { borderColor: l.color, color: l.color }}
                  >
                    {l.name}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Deskripsi', 'Description')}
          <textarea
            value={draft.desc}
            onChange={(e) => set({ desc: e.target.value })}
            rows={5}
            placeholder={t('Detail, langkah, tautan…', 'Details, steps, links…')}
            className={cn(inputCls, 'text-sm')}
          />
        </label>
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            {t('Checklist', 'Checklist')}
            {draft.checklist.length > 0 && (
              <>
                <span className="tabular-nums">
                  {done}/{draft.checklist.length}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full bg-brand-fill" style={{ width: `${(done / draft.checklist.length) * 100}%` }} />
                </span>
              </>
            )}
          </p>
          <ul className="space-y-1">
            {draft.checklist.map((x) => (
              <li key={x.id} className="flex items-center gap-2">
                <input type="checkbox" checked={x.done} onChange={(e) => set({ checklist: draft.checklist.map((y) => (y.id === x.id ? { ...y, done: e.target.checked } : y)) })} className="size-4" />
                <input
                  value={x.text}
                  onChange={(e) => set({ checklist: draft.checklist.map((y) => (y.id === x.id ? { ...y, text: e.target.value } : y)) })}
                  className={cn(
                    'min-w-0 flex-1 rounded border-transparent bg-transparent px-1 py-0.5 text-sm outline-none focus:border focus:border-input',
                    x.done && 'text-muted-foreground line-through',
                  )}
                />
                <button
                  type="button"
                  onClick={() => set({ checklist: draft.checklist.filter((y) => y.id !== x.id) })}
                  aria-label={t('Hapus', 'Remove')}
                  className="rounded p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!item.trim()) return
              set({ checklist: [...draft.checklist, { id: newId(), text: item.trim(), done: false }] })
              setItem('')
            }}
          >
            <input value={item} onChange={(e) => setItem(e.target.value)} placeholder={t('Tambah item…', 'Add an item…')} className={cn(inputCls, 'py-1.5 text-sm')} />
            <button type="submit" className="rounded-xl border px-3 text-sm hover:bg-muted">
              <Plus className="size-4" />
            </button>
          </form>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span className="flex-1">
            {t('Dibuat', 'Created')} {new Date(card.createdAt).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })}
          </span>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t(`Hapus kartu ${code(board, card)}?`, `Delete card ${code(board, card)}?`))) void onDelete()
            }}
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-red-600 hover:bg-muted"
          >
            <Trash2 className="size-3.5" /> {t('Hapus kartu', 'Delete card')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function NewBoard({ onCancel, onCreate }: { onCancel: () => void; onCreate: (b: Board) => Promise<void> }) {
  const t = useT()
  const [name, setName] = useState('')
  const [prefix, setPrefix] = useState('')
  const [touched, setTouched] = useState(false)
  const shownPrefix = touched ? prefix : prefixFrom(name)
  return (
    <Modal title={<p className="font-semibold">{t('Papan baru', 'New board')}</p>} onClose={onCancel}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) void onCreate(newBoard(name.trim(), shownPrefix || 'TB', t))
        }}
      >
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Nama papan', 'Board name')}
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Toko Online, Skripsi, Renovasi Rumah…', 'Online shop, Thesis, House renovation…')}
            className={inputCls}
          />
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Kode kartu', 'Card key prefix')}
          <input
            value={shownPrefix}
            onChange={(e) => {
              setTouched(true)
              setPrefix(cleanPrefix(e.target.value))
            }}
            placeholder="TB"
            className={cn(inputCls, 'font-mono uppercase')}
          />
          <span className="block text-[11px] font-normal">
            {t(`Kartu diberi nomor ${shownPrefix || 'TB'}-1, ${shownPrefix || 'TB'}-2, …`, `Cards are numbered ${shownPrefix || 'TB'}-1, ${shownPrefix || 'TB'}-2, …`)}
          </span>
        </label>
        <p className="text-xs text-muted-foreground">
          {t('Kolom awal: Akan dikerjakan, Sedang dikerjakan, Review, Selesai. Bisa diubah nanti.', 'Starting columns: To do, In progress, Review, Done. You can change them later.')}
        </p>
        <div className="flex gap-2">
          <button type="submit" disabled={!name.trim()} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {t('Buat papan', 'Create board')}
          </button>
          <button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">
            {t('Batal', 'Cancel')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function BoardSettings({ board, cardCount, onClose, onSave, onDelete }: { board: Board; cardCount: number; onClose: () => void; onSave: (b: Board) => Promise<void>; onDelete: () => Promise<void> }) {
  const t = useT()
  const [b, setB] = useState(board)
  const [label, setLabel] = useState('')
  const save = (next: Board) => {
    setB(next)
    void onSave(next)
  }
  return (
    <Modal title={<p className="font-semibold">{t('Pengaturan papan', 'Board settings')}</p>} onClose={onClose}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Nama papan', 'Board name')}
            <input value={b.name} onChange={(e) => setB({ ...b, name: e.target.value })} onBlur={() => b.name.trim() && save({ ...b, name: b.name.trim() })} className={inputCls} />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Kode kartu', 'Key prefix')}
            <input value={b.prefix} onChange={(e) => setB({ ...b, prefix: cleanPrefix(e.target.value) })} onBlur={() => b.prefix && save(b)} className={cn(inputCls, 'font-mono uppercase')} />
          </label>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Label', 'Labels')}</p>
          <ul className="space-y-1.5">
            {b.labels.map((l) => (
              <li key={l.id} className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={t('Ganti warna', 'Change color')}
                  onClick={() => save({ ...b, labels: b.labels.map((x) => (x.id === l.id ? { ...x, color: LABEL_COLORS[(LABEL_COLORS.indexOf(x.color) + 1) % LABEL_COLORS.length] } : x)) })}
                  className="size-6 shrink-0 rounded-md"
                  style={{ background: l.color }}
                />
                <input
                  value={l.name}
                  onChange={(e) => setB({ ...b, labels: b.labels.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x)) })}
                  onBlur={() => save(b)}
                  className={cn(inputCls, 'py-1 text-sm')}
                />
                <button
                  type="button"
                  onClick={() => save({ ...b, labels: b.labels.filter((x) => x.id !== l.id) })}
                  aria-label={t('Hapus label', 'Delete label')}
                  className="rounded p-1 text-muted-foreground hover:bg-muted"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!label.trim()) return
              save({ ...b, labels: [...b.labels, { id: newId(), name: label.trim(), color: LABEL_COLORS[b.labels.length % LABEL_COLORS.length] }] })
              setLabel('')
            }}
          >
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('Label baru', 'New label')} className={cn(inputCls, 'py-1.5 text-sm')} />
            <button type="submit" className="rounded-xl border px-3 text-sm hover:bg-muted">
              <Plus className="size-4" />
            </button>
          </form>
        </div>
        <p className="text-xs text-muted-foreground">
          {t(
            'Kolom diatur langsung di papan: klik nama kolom untuk mengganti, tombol ⋯ untuk batas WIP, urutan, dan hapus.',
            'Columns are edited on the board itself: click a column name to rename it, ⋯ for WIP limit, order and delete.',
          )}
        </p>
        <div className="border-t pt-3">
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t(`Hapus papan "${board.name}" beserta ${cardCount} kartunya?`, `Delete board "${board.name}" and its ${cardCount} cards?`))) void onDelete()
            }}
            className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm text-red-600 hover:bg-muted"
          >
            <Trash2 className="size-4" /> {t('Hapus papan', 'Delete board')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
