import type { ReactNode } from 'react'
import { parseNumber } from '@/tools/persen/percent'
import { locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

// Small building blocks the calculators share: a labelled text field that
// takes Indonesian or English number formats, a result tile, and rupiah.

export const inputCls =
  'w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** "1.500.000", "1,5", "12.5" alike; 0 for empty or invalid (or negative unless allowed). */
export function num(s: string, allowNegative = false): number {
  const n = parseNumber(s)
  if (!Number.isFinite(n)) return 0
  return allowNegative || n >= 0 ? n : 0
}

/**
 * A measurement typed with a decimal point or comma, negatives allowed:
 * "0.013" is 0.013 and "100.125" is 100.125 (num() would read a three-digit
 * group as thousands). Use it for engineering inputs, num() for money.
 */
export function dec(s: string): number {
  const v = parseFloat(s.trim().replace(',', '.'))
  return Number.isFinite(v) ? v : 0
}

export const rp = (n: number) => `Rp ${Math.round(n).toLocaleString(locale())}`
export const fmt = (n: number, digits = 2) => n.toLocaleString(locale(), { maximumFractionDigits: digits })

export function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  numeric = true,
  type,
  className,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  hint?: string
  numeric?: boolean
  type?: string
  className?: string
}) {
  return (
    <label className={cn('block space-y-1 text-xs font-medium text-muted-foreground', className)}>
      {label}
      <input
        type={type}
        inputMode={numeric && !type ? 'decimal' : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
        placeholder={placeholder}
      />
      {hint && <span className="block text-[11px] font-normal">{hint}</span>}
    </label>
  )
}

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'good' | 'bad' }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('text-2xl font-semibold tabular-nums', tone === 'bad' && 'text-red-600 dark:text-red-400', tone === 'good' && 'text-emerald-600 dark:text-emerald-400')}>
        {value}
      </p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

export function Stats({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  return (
    <div className={cn('grid gap-3 rounded-xl border bg-muted/40 p-4', cols === 2 && 'sm:grid-cols-2', cols === 3 && 'sm:grid-cols-3', cols === 4 && 'sm:grid-cols-2 lg:grid-cols-4')}>
      {children}
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>
}

export function Warn({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">{children}</p>
}
