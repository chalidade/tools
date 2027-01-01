import { useMemo, useRef, useState } from 'react'
import { Download, Plus, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { parseCsv, toCsv } from '@/lib/csv'
import { saveXlsx } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'
import { choices, dayNo, isDue, newCard, nextIn, review, streak, cardsFromRows, type Card, type Grade } from './sm2'

interface Deck {
  id: string
  name: string
  cards: Card[]
}
interface Store {
  decks: Deck[]
  /** Day numbers on which something was reviewed (last 400). */
  days: number[]
  /** Reviews done per day number, last 30. */
  per: Record<number, number>
}

const SAMPLE_VOCAB: [string, string][] = [
  ['apple', 'apel'], ['book', 'buku'], ['water', 'air'], ['house', 'rumah'], ['friend', 'teman'], ['school', 'sekolah'],
  ['market', 'pasar'], ['hungry', 'lapar'], ['happy', 'senang'], ['window', 'jendela'], ['morning', 'pagi'], ['street', 'jalan'],
]
const SAMPLE_TIMES: [string, string][] = []
for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b += 1) if (b >= a) SAMPLE_TIMES.push([`${a} × ${b}`, String(a * b)])

const sample = (): Deck[] => [
  { id: rowId(), name: 'Kosakata Inggris dasar / Basic English words', cards: SAMPLE_VOCAB.map(([q, a]) => newCard(rowId(), q, a)) },
  { id: rowId(), name: 'Tabel perkalian / Times tables', cards: SAMPLE_TIMES.map(([q, a]) => newCard(rowId(), q, a)) },
]

type Mode = 'flip' | 'choice'
const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const rand = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n

export default function Flashcard() {
  const t = useT()
  const [store, setStore] = useSaved<Store>('tools:flashcard', () => ({ decks: sample(), days: [], per: {} }), (s, blank) => {
    const x = s as Partial<Store> | null
    return x && Array.isArray(x.decks) ? { decks: x.decks, days: x.days ?? [], per: x.per ?? {} } : blank
  })
  const [deckId, setDeckId] = useState(store.decks[0]?.id ?? '')
  const [view, setView] = useState<'study' | 'edit'>('study')
  const [mode, setMode] = useState<Mode>('flip')
  const [reverse, setReverse] = useState(false)
  const [shown, setShown] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [error, setError] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const deck = store.decks.find((d) => d.id === deckId) ?? store.decks[0]
  const today = dayNo()
  const due = useMemo(() => (deck ? deck.cards.filter((c) => isDue(c, today)).sort((a, b) => a.due - b.due) : []), [deck, today])
  const cur = due[0]
  const canChoice = (deck?.cards.length ?? 0) >= 4
  const useChoice = mode === 'choice' && canChoice
  const opts = useMemo(() => (cur && deck ? choices(deck.cards, cur, rand, reverse) : []), [cur, deck, reverse])
  const doneToday = store.per[today] ?? 0

  const setDeck = (fn: (d: Deck) => Deck) => setStore((s) => ({ ...s, decks: s.decks.map((d) => (d.id === deck?.id ? fn(d) : d)) }))

  function grade(g: Grade) {
    if (!cur) return
    setDeck((d) => ({ ...d, cards: d.cards.map((c) => (c.id === cur.id ? review(c, g) : c)) }))
    setStore((s) => {
      const per: Record<number, number> = {}
      for (const [k, v] of Object.entries(s.per)) if (+k > today - 30) per[+k] = v
      per[today] = (per[today] ?? 0) + 1
      return { ...s, per, days: [...new Set([...s.days, today])].slice(-400) }
    })
    setShown(false)
    setPicked(null)
  }

  function addDeck() {
    const name = window.prompt(t('Nama dek', 'Deck name'))?.trim()
    if (!name) return
    const d: Deck = { id: rowId(), name, cards: [] }
    setStore((s) => ({ ...s, decks: [...s.decks, d] }))
    setDeckId(d.id)
    setView('edit')
  }
  function removeDeck() {
    if (!deck || !window.confirm(t(`Hapus dek "${deck.name}" dan semua kartunya?`, `Delete deck "${deck.name}" and all its cards?`))) return
    setStore((s) => ({ ...s, decks: s.decks.filter((d) => d.id !== deck.id) }))
    setDeckId('')
  }
  async function importFile(f: File | undefined) {
    if (!f || !deck) return
    setError('')
    try {
      const rows = cardsFromRows(parseCsv(await f.text()))
      if (!rows.length) throw new Error(t('Tidak ada baris dengan dua kolom (pertanyaan, jawaban).', 'No rows with two columns (question, answer).'))
      setDeck((d) => ({ ...d, cards: [...d.cards, ...rows.map((r) => newCard(rowId(), r.q, r.a))] }))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
    if (file.current) file.current.value = ''
  }
  const exportCsv = () => deck && downloadBlob(new Blob(['\ufeff' + toCsv(deck.cards.map((c) => [c.q, c.a]))], { type: 'text/csv' }), `${deck.name.slice(0, 40)}.csv`)
  const exportXlsx = () => deck && saveXlsx(`${deck.name.slice(0, 40)}.xlsx`, [{ name: 'Kartu', rows: [['Pertanyaan', 'Jawaban'], ...deck.cards.map((c) => [c.q, c.a])] }])
  const backup = () => downloadBlob(new Blob([JSON.stringify(store)], { type: 'application/json' }), 'flashcard-cadangan.json')
  async function restore(f: File | undefined) {
    if (!f) return
    try {
      const s = JSON.parse(await f.text()) as Store
      if (!Array.isArray(s.decks)) throw new Error()
      if (window.confirm(t('Ganti semua dek di perangkat ini?', 'Replace all decks on this device?'))) setStore({ decks: s.decks, days: s.days ?? [], per: s.per ?? {} })
    } catch {
      setError(t('Bukan file cadangan flashcard.', 'Not a flashcard backup file.'))
    }
  }

  const front = cur ? (reverse ? cur.a : cur.q) : ''
  const back = cur ? (reverse ? cur.q : cur.a) : ''
  const answer = back

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block min-w-48 flex-1 space-y-1 text-sm">
          <span className="text-xs font-medium text-muted-foreground">{t('Dek', 'Deck')}</span>
          <select className={field} value={deck?.id ?? ''} onChange={(e) => { setDeckId(e.target.value); setShown(false); setPicked(null) }}>
            {store.decks.map((d) => (
              <option key={d.id} value={d.id}>{d.name} ({d.cards.filter((c) => isDue(c, today)).length}/{d.cards.length})</option>
            ))}
          </select>
        </label>
        <Button variant="outline" onClick={addDeck}><Plus className="size-4" /> {t('Dek baru', 'New deck')}</Button>
        <Segmented label={t('Tampilan', 'View')} value={view} onChange={setView} options={[{ value: 'study', label: t('Belajar', 'Study') }, { value: 'edit', label: t('Kartu', 'Cards') }]} />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-xl border p-3"><div className="text-2xl font-semibold tabular-nums">{due.length}</div>{t('jatuh tempo', 'due')}</div>
        <div className="rounded-xl border p-3"><div className="text-2xl font-semibold tabular-nums">{doneToday}</div>{t('dipelajari hari ini', 'reviewed today')}</div>
        <div className="rounded-xl border p-3"><div className="text-2xl font-semibold tabular-nums">{streak(store.days)}</div>{t('hari beruntun', 'day streak')}</div>
      </div>

      {error && <ErrorNote message={error} />}

      {!deck ? (
        <p className="text-sm text-muted-foreground">{t('Belum ada dek. Buat dek baru untuk mulai.', 'No deck yet. Make a new one to start.')}</p>
      ) : view === 'study' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-4">
            <Segmented label={t('Mode', 'Mode')} value={mode} onChange={setMode} options={[{ value: 'flip', label: t('Balik kartu', 'Flip') }, { value: 'choice', label: t('Pilihan ganda', 'Multiple choice') }]} />
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input type="checkbox" checked={reverse} onChange={(e) => { setReverse(e.target.checked); setShown(false); setPicked(null) }} />
              {t('Balik arah (jawaban jadi soal)', 'Reverse (answer is the prompt)')}
            </label>
          </div>
          {mode === 'choice' && !canChoice && <p className="text-xs text-muted-foreground">{t('Pilihan ganda butuh minimal 4 kartu; memakai balik kartu.', 'Multiple choice needs at least 4 cards; using flip.')}</p>}

          {!cur ? (
            <div className="rounded-2xl border bg-card p-8 text-center">
              <p className="font-medium">{t('Semua kartu hari ini sudah dipelajari.', 'All of today’s cards are done.')}</p>
              <p className="mt-1 text-sm text-muted-foreground">{deck.cards.length ? t('Kartu berikutnya muncul sesuai jadwal.', 'The next cards appear as scheduled.') : t('Dek ini masih kosong: tambah kartu di tab Kartu.', 'This deck is empty: add cards in the Cards tab.')}</p>
            </div>
          ) : (
            <div className="rounded-2xl border bg-card p-5">
              <p className="whitespace-pre-wrap text-center text-2xl font-medium">{front}</p>
              {useChoice ? (
                <div className="mt-4 grid gap-2">
                  {opts.map((o) => (
                    <button
                      key={o}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => { setPicked(o); setShown(true) }}
                      className={`rounded-xl border px-4 py-3 text-left text-sm ${picked !== null ? (o === answer ? 'border-primary bg-primary/10' : o === picked ? 'border-destructive bg-destructive/10' : 'opacity-60') : 'hover:bg-muted'}`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              ) : shown ? (
                <p className="mt-4 whitespace-pre-wrap border-t pt-4 text-center text-xl text-muted-foreground">{back}</p>
              ) : (
                <Button className="mt-4 w-full" onClick={() => setShown(true)}>{t('Tampilkan jawaban', 'Show answer')}</Button>
              )}
              {shown && (
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {([[0, t('Lagi', 'Again')], [1, t('Sulit', 'Hard')], [2, t('Bagus', 'Good')], [3, t('Mudah', 'Easy')]] as [Grade, string][]).map(([g, label]) => (
                    <Button key={g} variant={g === 2 ? 'default' : 'outline'} onClick={() => grade(g)} className="h-auto flex-col py-2">
                      {label}
                      <span className="text-xs font-normal opacity-70">{nextIn(cur, g) === 0 ? t('hari ini', 'today') : t(`${nextIn(cur, g)} hari`, `${nextIn(cur, g)} d`)}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <AddCard onAdd={(q, a) => setDeck((d) => ({ ...d, cards: [...d.cards, newCard(rowId(), q, a)] }))} />
          <ul className="max-h-96 space-y-1 overflow-y-auto">
            {deck.cards.map((c) => (
              <li key={c.id} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate">{c.q}</span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{c.a}</span>
                <button type="button" aria-label={t('Hapus kartu', 'Delete card')} onClick={() => setDeck((d) => ({ ...d, cards: d.cards.filter((x) => x.id !== c.id) }))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => file.current?.click()}><Upload className="size-4" /> {t('Impor CSV', 'Import CSV')}</Button>
            <input ref={file} type="file" accept=".csv,.txt,text/csv" hidden onChange={(e) => importFile(e.target.files?.[0])} />
            <Button variant="outline" size="sm" onClick={exportCsv}><Download className="size-4" /> CSV</Button>
            <Button variant="outline" size="sm" onClick={exportXlsx}><Download className="size-4" /> Excel</Button>
            <Button variant="outline" size="sm" onClick={removeDeck}><Trash2 className="size-4" /> {t('Hapus dek', 'Delete deck')}</Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
        <span>{t('Semua dek tersimpan di perangkat ini saja.', 'All decks stay on this device only.')}</span>
        <Button variant="outline" size="sm" onClick={backup}>{t('Cadangkan semua', 'Back up all')}</Button>
        <label className="cursor-pointer rounded-md border px-2.5 py-1 hover:bg-muted">
          {t('Pulihkan', 'Restore')}
          <input type="file" accept=".json,application/json" hidden onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </div>
    </div>
  )
}

function AddCard({ onAdd }: { onAdd: (q: string, a: string) => void }) {
  const t = useT()
  const [q, setQ] = useState('')
  const [a, setA] = useState('')
  const submit = () => {
    if (!q.trim() || !a.trim()) return
    onAdd(q.trim(), a.trim())
    setQ('')
    setA('')
  }
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
      <input className={field} value={q} placeholder={t('Pertanyaan', 'Question')} onChange={(e) => setQ(e.target.value)} />
      <input className={field} value={a} placeholder={t('Jawaban', 'Answer')} onChange={(e) => setA(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      <Button onClick={submit}><Plus className="size-4" /> {t('Tambah', 'Add')}</Button>
    </div>
  )
}
