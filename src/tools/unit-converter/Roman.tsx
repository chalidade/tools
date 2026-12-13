import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { useT } from '@/lib/i18n'
import { fromRoman, romanDate, toRoman } from './numerals'

const inputCls =
  'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Numbers ⇄ Roman numerals, plus a date in Roman numerals. */
export default function Roman() {
  const t = useT()
  const [num, setNum] = useState('2026')
  const [rom, setRom] = useState('MMXXVI')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))

  const n = Number(num.replace(/[.\s]/g, ''))
  const asRoman = num.trim() ? toRoman(n) : null
  const read = fromRoman(rom)
  const d = date ? new Date(date + 'T12:00') : null
  const rd = d && !isNaN(+d) ? romanDate(d) : null
  const dateText = rd ? `${rd.day}.${rd.month}.${rd.year}` : ''

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="space-y-2 rounded-xl border p-4">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Angka (1–3999)', 'Number (1–3999)')}
            <input inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} className={inputCls} />
          </label>
          {asRoman ? (
            <div className="flex items-center justify-between gap-2">
              <p className="break-all font-mono text-2xl font-semibold">{asRoman}</p>
              <CopyButton text={asRoman} variant="outline" />
            </div>
          ) : (
            num.trim() && (
              <p className="text-sm text-destructive" role="alert">
                {t('Angka Romawi standar hanya untuk 1 sampai 3999.', 'Standard Roman numerals only cover 1 to 3999.')}
              </p>
            )
          )}
        </section>

        <section className="space-y-2 rounded-xl border p-4">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Angka Romawi', 'Roman numeral')}
            <input value={rom} onChange={(e) => setRom(e.target.value.toUpperCase())} className={`${inputCls} font-mono uppercase`} />
          </label>
          {read ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-2xl font-semibold tabular-nums">{read.value}</p>
                <CopyButton text={String(read.value)} variant="outline" />
              </div>
              {!read.valid && (
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  {t(
                    `Penulisan ini tidak baku. Bentuk standarnya ${read.canonical}.`,
                    `This isn't the standard spelling. The standard form is ${read.canonical}.`,
                  )}
                </p>
              )}
            </>
          ) : (
            rom.trim() && (
              <p className="text-sm text-destructive" role="alert">
                {t('Gunakan huruf I, V, X, L, C, D, dan M saja.', 'Use only the letters I, V, X, L, C, D and M.')}
              </p>
            )
          )}
        </section>
      </div>

      <section className="space-y-2 rounded-xl border p-4">
        <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
          {t('Tanggal dalam angka Romawi (untuk undangan, tato, cincin)', 'A date in Roman numerals (invitations, tattoos, rings)')}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        </label>
        {rd && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="break-all font-mono text-2xl font-semibold">{dateText}</p>
            <div className="flex gap-2">
              <CopyButton text={dateText} variant="outline" />
              <CopyButton text={`${rd.day} · ${rd.month} · ${rd.year}`} variant="ghost" label={t('Salin dengan titik tengah', 'Copy with middle dots')} />
            </div>
          </div>
        )}
      </section>

      <div className="overflow-x-auto">
        <table className="w-full max-w-xl text-sm">
          <tbody className="divide-y">
            {[1, 4, 5, 9, 10, 40, 50, 90, 100, 400, 500, 900, 1000].map((v) => (
              <tr key={v}>
                <td className="py-1 pr-4 tabular-nums">{v}</td>
                <td className="py-1 font-mono">{toRoman(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
