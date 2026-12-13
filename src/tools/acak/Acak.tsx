import { useEffect, useState } from 'react'
import { Dices, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { useRoute } from '@/lib/route'
import { locale, useT } from '@/lib/i18n'
import { between, numbers, pickFrom, randomInt, shuffle } from './random'

type Mode = 'number' | 'list' | 'shuffle' | 'yesno' | 'dice' | 'coin'
const START: Record<string, Mode> = { 'lempar-koin': 'coin', 'dadu-online': 'dice' }
const KEY = 'acak:v1'

type Settings = { min: string; max: string; count: string; unique: boolean; sorted: boolean; list: string; pick: string; dice: string }
const DEFAULTS: Settings = { min: '1', max: '100', count: '1', unique: true, sorted: false, list: '', pick: '1', dice: '2' }

function load(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}

const inputCls =
  'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']
const int = (s: string, d: number) => {
  const v = Number(String(s).replace(/[.\s]/g, '').replace(',', '.'))
  return Number.isFinite(v) ? Math.trunc(v) : d
}

/** Random numbers, picks from a list, shuffles, yes/no, dice and a coin. */
export default function Acak() {
  const t = useT()
  const { slug } = useRoute()
  const [mode, setMode] = useState<Mode>(START[slug] ?? 'number')
  const [s, setS] = useState(load)
  const [result, setResult] = useState<{ text: string; big: string; at: number } | null>(null)
  const [error, setError] = useState('')
  const [history, setHistory] = useState<{ text: string; at: number }[]>([])
  const [bump, setBump] = useState(0)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      // Not remembered.
    }
  }, [s])
  useEffect(() => {
    setResult(null)
    setError('')
  }, [mode])

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((o) => ({ ...o, [k]: v }))
  const items = s.list
    .split(/\n/)
    .map((x) => x.trim())
    .filter(Boolean)

  function run() {
    setError('')
    let big = ''
    let text = ''
    const fmt = (n: number) => n.toLocaleString(locale())
    if (mode === 'number') {
      const count = Math.min(10000, Math.max(1, int(s.count, 1)))
      const list = numbers(int(s.min, 1), int(s.max, 100), count, s.unique)
      if (!list)
        return setError(t('Rentangnya terlalu kecil untuk angka tanpa pengulangan sebanyak itu.', 'The range is too small for that many numbers without repeats.'))
      if (s.sorted) list.sort((a, b) => a - b)
      text = list.join(', ')
      big = list.length === 1 ? fmt(list[0]) : list.length <= 12 ? list.map(fmt).join(' · ') : ''
    } else if (mode === 'list' || mode === 'shuffle') {
      if (items.length < 2) return setError(t('Isi minimal 2 baris.', 'Enter at least 2 lines.'))
      const out = mode === 'shuffle' ? shuffle(items) : pickFrom(items, Math.max(1, int(s.pick, 1)), s.unique)
      text = mode === 'shuffle' ? out.map((x, i) => `${i + 1}. ${x}`).join('\n') : out.join(', ')
      big = out.length === 1 ? out[0] : ''
    } else if (mode === 'yesno') {
      big = text = randomInt(2) ? t('Ya', 'Yes') : t('Tidak', 'No')
    } else if (mode === 'coin') {
      big = text = randomInt(2) ? t('Angka', 'Heads') : t('Gambar', 'Tails')
    } else {
      const n = Math.min(10, Math.max(1, int(s.dice, 1)))
      const rolls = Array.from({ length: n }, () => between(1, 6))
      const sum = rolls.reduce((a, b) => a + b, 0)
      big = rolls.map((r) => DIE[r - 1]).join(' ')
      text = n > 1 ? `${rolls.join(' + ')} = ${sum}` : String(sum)
    }
    const at = Date.now()
    setResult({ text, big, at })
    setBump((b) => b + 1)
    setHistory((h) => [{ text, at }, ...h].slice(0, 30))
  }

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Acak apa', 'Randomize')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'number', label: t('Angka', 'Numbers') },
          { value: 'list', label: t('Pilih dari daftar', 'Pick from a list') },
          { value: 'shuffle', label: t('Acak urutan', 'Shuffle a list') },
          { value: 'yesno', label: t('Ya / Tidak', 'Yes / No') },
          { value: 'coin', label: t('Lempar koin', 'Coin flip') },
          { value: 'dice', label: t('Dadu', 'Dice') },
        ]}
      />

      {mode === 'number' && (
        <div className="grid max-w-xl grid-cols-3 gap-3">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Dari', 'From')}
            <input inputMode="numeric" value={s.min} onChange={(e) => set('min', e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Sampai', 'To')}
            <input inputMode="numeric" value={s.max} onChange={(e) => set('max', e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">
            {t('Jumlah', 'How many')}
            <input inputMode="numeric" value={s.count} onChange={(e) => set('count', e.target.value)} className={inputCls} />
          </label>
          <label className="col-span-3 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2">
              <input type="checkbox" checked={s.unique} onChange={(e) => set('unique', e.target.checked)} />
              {t('Tanpa pengulangan', 'No repeats')}
            </span>
            <span className="flex items-center gap-2">
              <input type="checkbox" checked={s.sorted} onChange={(e) => set('sorted', e.target.checked)} />
              {t('Urutkan hasil', 'Sort the result')}
            </span>
          </label>
        </div>
      )}

      {(mode === 'list' || mode === 'shuffle') && (
        <div className="grid max-w-2xl gap-3 sm:grid-cols-[1fr_12rem]">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Daftar (satu per baris)', 'List (one per line)')}
            <textarea
              rows={7}
              value={s.list}
              onChange={(e) => set('list', e.target.value)}
              className={inputCls}
              placeholder={t('Nasi goreng\nMie ayam\nSoto\nBakso', 'Pizza\nSushi\nTacos\nCurry')}
            />
            <span className="font-normal">{t(`${items.length} baris`, `${items.length} lines`)}</span>
          </label>
          {mode === 'list' && (
            <div className="space-y-3">
              <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                {t('Ambil berapa', 'How many')}
                <input inputMode="numeric" value={s.pick} onChange={(e) => set('pick', e.target.value)} className={inputCls} />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={s.unique} onChange={(e) => set('unique', e.target.checked)} />
                {t('Tanpa pengulangan', 'No repeats')}
              </label>
            </div>
          )}
        </div>
      )}

      {mode === 'dice' && (
        <label className="block max-w-40 space-y-1 text-xs font-medium text-muted-foreground">
          {t('Jumlah dadu (1–10)', 'Number of dice (1–10)')}
          <input type="number" min={1} max={10} value={s.dice} onChange={(e) => set('dice', e.target.value)} className={inputCls} />
        </label>
      )}

      <div className="rounded-xl border bg-muted/40 p-6 text-center" aria-live="polite">
        {result ? (
          <>
            {result.big && (
              <p key={bump} className="animate-[rise-in_0.25s_ease-out_backwards] break-words text-4xl font-semibold sm:text-5xl">
                {result.big}
              </p>
            )}
            {(!result.big || mode === 'dice') && (
              <p className={`whitespace-pre-wrap break-words ${result.big ? 'mt-2 text-lg text-muted-foreground' : 'text-left text-lg'}`}>{result.text}</p>
            )}
          </>
        ) : (
          <p className="text-3xl font-semibold text-muted-foreground">—</p>
        )}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button size="lg" onClick={run} className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
            <Dices /> {result ? t('Acak lagi', 'Again') : t('Acak', 'Randomize')}
          </Button>
          {result && <CopyButton text={result.text} variant="outline" />}
        </div>
        {error && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>

      {history.length > 1 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">{t('Riwayat', 'History')}</h2>
            <Button variant="ghost" size="sm" onClick={() => setHistory([])}>
              <RotateCcw /> {t('Hapus', 'Clear')}
            </Button>
          </div>
          <ul className="max-h-60 divide-y overflow-auto rounded-xl border text-sm">
            {history.map((h, i) => (
              <li key={h.at + '-' + i} className="flex justify-between gap-3 px-3 py-2">
                <span className="line-clamp-2 whitespace-pre-wrap break-words">{h.text}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(h.at).toLocaleTimeString(locale(), { timeStyle: 'medium' })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          'Semua hasil memakai crypto.getRandomValues dari browser, tanpa bias modulo. Untuk mengundi nama, roda putar, atau bagi kelompok, pakai alat Undian.',
          'Every result uses the browser’s crypto.getRandomValues, without modulo bias. To draw names, spin a wheel or make teams, use the Random Draw tool.',
        )}
      </p>
    </div>
  )
}
