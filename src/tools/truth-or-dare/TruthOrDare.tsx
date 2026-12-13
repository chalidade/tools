import { useEffect, useState } from 'react'
import { Plus, SkipForward, Trash2, Users } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { useT, useLang } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { DARES, LEVELS, TRUTHS, type Level } from './cards'

const KEY = 'toowl:truth-or-dare:v1'
type Saved = { players: string; custom: { kind: 'truth' | 'dare'; text: string }[] }

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v && typeof v.players === 'string' && Array.isArray(v.custom)) return v
  } catch {
    // Storage blocked: start empty.
  }
  return { players: '', custom: [] }
}

export default function TruthOrDare() {
  const t = useT()
  const lang = useLang()
  const [saved] = useState(load)
  const [players, setPlayers] = useState(saved.players)
  const [custom, setCustom] = useState(saved.custom)
  const [level, setLevel] = useState<Level>('friends')
  const [turn, setTurn] = useState(0)
  const [shown, setShown] = useState<{ kind: 'truth' | 'dare'; text: string } | null>(null)
  const [draft, setDraft] = useState('')
  const [draftKind, setDraftKind] = useState<'truth' | 'dare'>('truth')
  const used = useState(() => new Set<string>())[0]

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ players, custom }))
    } catch {
      // Not remembered.
    }
  }, [players, custom])

  const names = players.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean)
  const who = names.length ? names[turn % names.length] : null

  function draw(kind: 'truth' | 'dare') {
    const base = (kind === 'truth' ? TRUTHS : DARES)[level].map((c) => (lang === 'en' ? c[1] : c[0]))
    const mine = custom.filter((c) => c.kind === kind).map((c) => c.text)
    const all = [...base, ...mine]
    let pool = all.filter((x) => !used.has(kind + x))
    if (!pool.length) {
      all.forEach((x) => used.delete(kind + x))
      pool = all
    }
    const text = pool[randomInt(pool.length)]
    used.add(kind + text)
    setShown({ kind, text })
  }

  function next() {
    setShown(null)
    setTurn((n) => n + 1)
  }

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Tingkat', 'Level')}
        value={level}
        onChange={(v) => {
          setLevel(v)
          setShown(null)
        }}
        options={LEVELS.map((l) => ({ value: l.id, label: t(l.label[0], l.label[1]) }))}
      />

      <label className="block max-w-xl space-y-1 text-xs font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Users className="size-3.5" /> {t('Nama pemain (satu per baris, boleh kosong)', 'Player names (one per line, optional)')}
        </span>
        <textarea
          value={players}
          onChange={(e) => setPlayers(e.target.value)}
          rows={3}
          className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <div className="rounded-xl border bg-muted/40 p-6 text-center" aria-live="polite">
        <p className="text-sm text-muted-foreground">{who ? t(`Giliran ${who}`, `${who}'s turn`) : t('Pilih jujur atau tantangan', 'Pick truth or dare')}</p>
        {shown ? (
          <>
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-brand-2">{shown.kind === 'truth' ? t('Jujur', 'Truth') : t('Tantangan', 'Dare')}</p>
            <p className="mx-auto mt-2 max-w-xl text-2xl font-semibold">{shown.text}</p>
          </>
        ) : (
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => draw('truth')} className="rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
              {t('Jujur', 'Truth')}
            </button>
            <button type="button" onClick={() => draw('dare')} className="rounded-xl border px-6 py-3 text-sm font-medium hover:bg-muted">
              {t('Tantangan', 'Dare')}
            </button>
          </div>
        )}
        {shown && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => draw(shown.kind)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
              <SkipForward className="size-4" /> {t('Lewati', 'Skip')}
            </button>
            <button type="button" onClick={next} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              {t('Selesai, giliran berikutnya', 'Done, next turn')}
            </button>
          </div>
        )}
      </div>

      <section className="max-w-xl space-y-2">
        <h2 className="text-sm font-medium">{t('Kartu buatan sendiri', 'Your own cards')}</h2>
        <div className="flex flex-wrap gap-2">
          <select
            value={draftKind}
            onChange={(e) => setDraftKind(e.target.value as 'truth' | 'dare')}
            className="rounded-xl border bg-background px-3 py-2 text-sm"
            aria-label={t('Jenis kartu', 'Card type')}
          >
            <option value="truth">{t('Jujur', 'Truth')}</option>
            <option value="dare">{t('Tantangan', 'Dare')}</option>
          </select>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && draft.trim()) {
                setCustom([...custom, { kind: draftKind, text: draft.trim() }])
                setDraft('')
              }
            }}
            className="min-w-0 flex-1 rounded-xl border bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder={t('Tulis pertanyaan atau tantangan', 'Write a question or dare')}
          />
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={() => {
              setCustom([...custom, { kind: draftKind, text: draft.trim() }])
              setDraft('')
            }}
            className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
          >
            <Plus className="size-4" /> {t('Tambah', 'Add')}
          </button>
        </div>
        {custom.length > 0 && (
          <ul className="divide-y rounded-xl border text-sm">
            {custom.map((c, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-3 py-2">
                <span>
                  <span className="mr-2 text-xs text-muted-foreground">{c.kind === 'truth' ? t('Jujur', 'Truth') : t('Tantangan', 'Dare')}</span>
                  {c.text}
                </span>
                <button type="button" aria-label={t('Hapus', 'Delete')} onClick={() => setCustom(custom.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-foreground">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-xs text-muted-foreground">
        {t('Semua kartu sopan secara bawaan dan ditulis khusus untuk situs ini. Kartu buatanmu hanya disimpan di perangkat ini.', 'All built-in cards are family-friendly and written for this site. Your own cards stay on this device.')}
      </p>
    </div>
  )
}
