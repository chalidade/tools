import { useMemo, useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'
import { DZIKIR, SET_LABEL, type Set } from './data'

const today = () => new Date().toLocaleDateString('en-CA')

interface Progress {
  day: string
  /** `${set}:${id}` → times read today. */
  done: Record<string, number>
}

const ARABIC = "'Noto Naskh Arabic','Amiri','Scheherazade New','Geeza Pro','Traditional Arabic',serif"

export default function Dzikir() {
  const t = useT()
  const [set, setSet] = useState<Set>(() => (new Date().getHours() < 15 ? 'pagi' : 'petang'))
  const [latin, setLatin] = useState(true)
  const [size, setSize] = useState(28)
  const [prog, setProg] = useSaved<Progress>(
    'tools:dzikir',
    () => ({ day: today(), done: {} }),
    (stored, blank) => {
      const s = stored as Partial<Progress> | null
      // A new day starts every count from zero.
      return s && s.day === blank.day && s.done ? { day: s.day, done: s.done } : blank
    },
  )
  const items = useMemo(() => DZIKIR.filter((d) => d.sets.includes(set)), [set])
  const key = (id: string) => `${set}:${id}`
  const count = (id: string) => prog.done[key(id)] ?? 0
  const finished = items.filter((d) => count(d.id) >= d.count).length

  function tap(id: string, max: number) {
    setProg((p) => {
      const now = p.day === today() ? p.done : {}
      const n = Math.min(max, (now[key(id)] ?? 0) + 1)
      if (n === max && now[key(id)] !== max) navigator.vibrate?.(60)
      return { day: today(), done: { ...now, [key(id)]: n } }
    })
  }
  const resetSet = () =>
    setProg((p) => ({ day: today(), done: Object.fromEntries(Object.entries(p.done).filter(([k]) => !k.startsWith(`${set}:`))) }))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Segmented
          label={t('Bacaan', 'Reading')}
          value={set}
          onChange={setSet}
          options={(Object.keys(SET_LABEL) as Set[]).map((s) => ({ value: s, label: t(...SET_LABEL[s]) }))}
        />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={latin} onChange={(e) => setLatin(e.target.checked)} />
            {t('Latin', 'Transliteration')}
          </label>
          <label className="flex items-center gap-2">
            {t('Ukuran', 'Size')}
            <input type="range" min={20} max={44} value={size} onChange={(e) => setSize(+e.target.value)} />
          </label>
          <Button variant="outline" size="sm" onClick={resetSet}>
            <RotateCcw className="size-4" /> {t('Ulang dari awal', 'Start over')}
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {t(`Selesai ${finished} dari ${items.length} bacaan hari ini. Hitungan kembali nol besok.`, `${finished} of ${items.length} done today. Counts reset tomorrow.`)}
      </p>

      <ol className="space-y-3">
        {items.map((d) => {
          const n = count(d.id)
          const full = n >= d.count
          return (
            <li key={d.id} className={cn('rounded-2xl border bg-card p-4', full && 'border-primary/60')}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-medium">{t(...d.title)}</h3>
                <span className="shrink-0 text-xs text-muted-foreground">{t(`${d.count}×`, `${d.count}×`)}</span>
              </div>
              <p dir="rtl" lang="ar" className="mt-3 leading-[2.1]" style={{ fontFamily: ARABIC, fontSize: size }}>
                {d.arabic}
              </p>
              {latin && <p className="mt-2 text-sm italic text-muted-foreground">{d.latin}</p>}
              <p className="mt-2 text-sm">{t(...d.meaning)}</p>
              <p className="mt-2 text-xs text-muted-foreground">{t('Sumber', 'Source')}: {d.src}</p>
              <button
                type="button"
                onClick={() => tap(d.id, d.count)}
                disabled={full}
                aria-label={t(`Hitung ${d.title[0]}`, `Count ${d.title[1]}`)}
                className={cn(
                  'mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-lg font-medium tabular-nums transition-colors',
                  full ? 'bg-brand-fill text-brand-ink' : 'bg-muted/60 hover:bg-muted',
                )}
              >
                {full ? <Check className="size-5" /> : null}
                {n} / {d.count}
              </button>
            </li>
          )
        })}
      </ol>

      <p className="text-xs text-muted-foreground">
        {t(
          'Teks Arab diketik dari kumpulan doa yang umum (Hisnul Muslim) dan hanya untuk membantu mengingat; periksa dengan mushaf atau guru bila ragu. Hitungan tersimpan di perangkat ini.',
          'The Arabic is typed from common prayer collections (Hisnul Muslim) and is meant as an aid; check against a mushaf or a teacher if unsure. Counts are kept on this device.',
        )}
      </p>
    </div>
  )
}
