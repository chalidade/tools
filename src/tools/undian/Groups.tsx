import { useEffect, useState } from 'react'
import { Shuffle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { parseNames, uniqueNames } from './draw'
import { splitGroups } from './teams'

const KEY = 'tools:kelompok:v1'

type Saved = { text: string; by: 'count' | 'size'; n: number; groups: string[][] }

function load(): Saved {
  const empty: Saved = { text: '', by: 'count', n: 2, groups: [] }
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v && typeof v.text === 'string') return { ...empty, ...v }
    const draw = JSON.parse(localStorage.getItem('tools:undian:v1') ?? 'null')
    if (draw && typeof draw.text === 'string') return { ...empty, text: draw.text }
  } catch {
    // Storage blocked.
  }
  return empty
}

/** Random, balanced teams from a list of names. */
export default function Groups() {
  const t = useT()
  const [saved] = useState(load)
  const [text, setText] = useState(saved.text)
  const [by, setBy] = useState(saved.by)
  const [n, setN] = useState(saved.n)
  const [groups, setGroups] = useState<string[][]>(saved.groups)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ text, by, n, groups }))
    } catch {
      // Not remembered.
    }
  }, [text, by, n, groups])

  const names = uniqueNames(parseNames(text))
  const label = (i: number) => t(`Kelompok ${i + 1}`, `Group ${i + 1}`)
  const asText = groups.map((g, i) => `${label(i)}\n${g.map((m, j) => `${j + 1}. ${m}`).join('\n')}`).join('\n\n')

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_16rem]">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Daftar nama (satu per baris, atau pisahkan dengan koma)', 'Names (one per line, or comma-separated)')}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder={t('Ani\nBudi\nCitra\nDewi', 'Ann\nBen\nCara\nDan')}
          />
          <span className="block font-normal">{t(`${names.length} nama`, `${names.length} names`)}</span>
        </label>
        <div className="space-y-3">
          <Segmented
            label={t('Bagi berdasarkan', 'Split by')}
            value={by}
            onChange={setBy}
            options={[
              { value: 'count', label: t('Jumlah kelompok', 'Number of groups') },
              { value: 'size', label: t('Orang per kelompok', 'People per group') },
            ]}
          />
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {by === 'count' ? t('Jumlah kelompok', 'Number of groups') : t('Orang per kelompok', 'People per group')}
            <input
              type="number"
              min={1}
              max={100}
              value={n}
              onChange={(e) => setN(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              className="w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground"
            />
          </label>
          <Button
            className="w-full bg-brand-fill text-brand-ink hover:bg-brand-fill/90"
            disabled={names.length < 2}
            onClick={() => setGroups(splitGroups(names, by, n))}
          >
            <Shuffle /> {groups.length ? t('Acak ulang', 'Shuffle again') : t('Bagi kelompok', 'Make groups')}
          </Button>
        </div>
      </div>

      {groups.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">{t(`${groups.length} kelompok`, `${groups.length} groups`)}</h2>
            <CopyButton text={asText} variant="outline" label={t('Salin semua', 'Copy all')} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g, i) => (
              <div key={i} className="rounded-xl border p-3">
                <p className="mb-2 font-mono text-xs uppercase tracking-wide text-brand-2">
                  {label(i)} · {g.length}
                </p>
                <ol className="space-y-1 text-sm">
                  {g.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
