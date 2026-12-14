import { useMemo, useState } from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { CLASSES, CODES } from './codes'

const tone = (c: number) =>
  c < 200 ? 'text-muted-foreground' : c < 300 ? 'text-brand-2' : c < 400 ? 'text-foreground' : c < 500 ? 'text-amber-600 dark:text-amber-400' : 'text-destructive'

export default function HttpStatus() {
  const t = useT()
  const [q, setQ] = useState('')
  const [cls, setCls] = useState('')
  const [open, setOpen] = useState<number | null>(null)

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    return CODES.filter((r) => {
      if (cls && String(r[0])[0] !== cls) return false
      if (!s) return true
      return String(r[0]).startsWith(s) || [r[1], r[2], r[3], r[4], r[5]].some((x) => x.toLowerCase().includes(s))
    })
  }, [q, cls])

  return (
    <div className="space-y-4">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        inputMode="search"
        spellCheck={false}
        aria-label={t('Cari kode atau kata', 'Search a code or word')}
        placeholder={t('Cari: 404, timeout, redirect…', 'Search: 404, timeout, redirect…')}
        className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="flex flex-wrap gap-2">
        {[['', t('Semua', 'All'), t('Semua', 'All')], ...CLASSES].map(([k, id, en]) => (
          <button
            key={k}
            type="button"
            onClick={() => setCls(k)}
            aria-pressed={cls === k}
            className={cn('rounded-full border px-3 py-1 text-xs transition-colors', cls === k ? 'border-brand-2 text-brand-2' : 'hover:border-brand-2')}
          >
            {k === '' ? id : t(id, en)}
          </button>
        ))}
      </div>

      {rows.length === 0 && <p className="text-sm text-muted-foreground">{t('Tidak ada kode yang cocok.', 'No matching code.')}</p>}
      <ul className="divide-y rounded-xl border">
        {rows.map((r) => {
          const isOpen = open === r[0]
          return (
            <li key={r[0]}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : r[0])}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 px-3 py-2.5 text-left"
              >
                <span className={cn('w-10 shrink-0 font-mono text-base font-semibold', tone(r[0]))}>{r[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{r[1]}</span>
                  <span className="block text-sm text-muted-foreground">{t(r[2], r[3])}</span>
                  {isOpen && (
                    <span className="mt-2 block rounded-lg bg-muted/40 p-3 text-sm">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">{t('Kapan muncul / cara menanganinya', 'When it appears / what to do')}</span>
                      {t(r[4], r[5])}
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
