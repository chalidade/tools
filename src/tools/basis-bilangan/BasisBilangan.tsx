import { useMemo, useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { group, parseBase, toBase, twos, WIDTHS } from './base'

const inputCls =
  'w-full rounded-xl border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

type Preset = '2' | '8' | '10' | '16' | 'x'

export default function BasisBilangan() {
  const t = useT()
  const [text, setText] = useState('255')
  const [preset, setPreset] = useState<Preset>('10')
  const [custom, setCustom] = useState(36)
  const [outBase, setOutBase] = useState(32)
  const [bits, setBits] = useState<number>(8)

  const base = preset === 'x' ? custom : Number(preset)
  const parsed = useMemo(() => {
    if (!text.trim()) return { n: null as bigint | null, error: '' }
    try {
      return { n: parseBase(text, base), error: '' }
    } catch (e) {
      return { n: null, error: e instanceof Error ? e.message : String(e) }
    }
  }, [text, base])
  const n = parsed.n
  const tw = n === null ? null : twos(n, bits)

  const rows: { label: string; value: string; shown: string }[] =
    n === null
      ? []
      : [
          { label: t('Biner (2)', 'Binary (2)'), value: toBase(n, 2), shown: group(toBase(n, 2), 4) },
          { label: t('Oktal (8)', 'Octal (8)'), value: toBase(n, 8), shown: toBase(n, 8) },
          { label: t('Desimal (10)', 'Decimal (10)'), value: toBase(n, 10), shown: group(toBase(n, 10), 3) },
          { label: t('Heksadesimal (16)', 'Hexadecimal (16)'), value: toBase(n, 16).toUpperCase(), shown: group(toBase(n, 16).toUpperCase(), 2) },
          { label: t(`Basis ${outBase}`, `Base ${outBase}`), value: toBase(n, outBase), shown: toBase(n, outBase) },
        ]

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Segmented
          label={t('Angka yang diketik berbasis', 'The number you type is in base')}
          value={preset}
          onChange={setPreset}
          options={[
            { value: '2', label: t('Biner', 'Binary') },
            { value: '8', label: t('Oktal', 'Octal') },
            { value: '10', label: t('Desimal', 'Decimal') },
            { value: '16', label: 'Hex' },
            { value: 'x', label: t('Lainnya', 'Other') },
          ]}
        />
        {preset === 'x' && (
          <label className="flex items-center gap-2 text-sm">
            {t('Basis', 'Base')}
            <input
              type="number"
              min={2}
              max={36}
              value={custom}
              onChange={(e) => setCustom(Math.min(36, Math.max(2, Number(e.target.value) || 2)))}
              className="w-20 rounded-lg border bg-background px-2 py-1 font-mono"
            />
            <span className="text-muted-foreground">2–36</span>
          </label>
        )}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          inputMode="text"
          aria-label={t('Angka', 'Number')}
          placeholder={t('Mis. 255, 0xFF, 0b1010, -42', 'e.g. 255, 0xFF, 0b1010, -42')}
          className={inputCls}
        />
      </div>

      {parsed.error && <ErrorNote message={parsed.error} />}

      {rows.length > 0 && (
        <div className="space-y-2">
          <ul className="divide-y rounded-xl border">
            {rows.map((r) => (
              <li key={r.label} className="flex items-center gap-3 px-3 py-2">
                <span className="w-36 shrink-0 text-xs text-muted-foreground">{r.label}</span>
                <code className="min-w-0 flex-1 text-sm break-all">{r.shown}</code>
                <CopyButton text={r.value} />
              </li>
            ))}
          </ul>
          <label className="flex items-center gap-2 text-sm">
            {t('Baris terakhir pakai basis', 'Last row uses base')}
            <input
              type="number"
              min={2}
              max={36}
              value={outBase}
              onChange={(e) => setOutBase(Math.min(36, Math.max(2, Number(e.target.value) || 2)))}
              className="w-20 rounded-lg border bg-background px-2 py-1 font-mono"
            />
          </label>
        </div>
      )}

      <div className="space-y-3 rounded-xl border p-4">
        <h3 className="text-sm font-medium">{t('Komplemen dua (bilangan bertanda)', "Two's complement (signed numbers)")}</h3>
        <Segmented
          label={t('Lebar', 'Width')}
          value={bits}
          onChange={setBits}
          options={WIDTHS.map((w) => ({ value: w, label: `${w} bit` }))}
        />
        {tw && n !== null ? (
          tw.fits ? (
            <ul className="space-y-1 text-sm">
              <li>
                {t('Pola bit', 'Bit pattern')}:{' '}
                <code className="break-all">{group(toBase(tw.unsigned, 2).padStart(bits, '0'), 4)}</code>
              </li>
              <li>
                Hex: <code>{toBase(tw.unsigned, 16).toUpperCase().padStart(bits / 4, '0')}</code>
              </li>
              <li>
                {t('Dibaca bertanda', 'As signed')}: <code>{tw.asSigned.toString()}</code> · {t('tak bertanda', 'as unsigned')}: <code>{tw.unsigned.toString()}</code>
              </li>
            </ul>
          ) : (
            <p className="text-sm text-destructive">
              {t(`Tidak muat di ${bits} bit. Rentang bertanda: ${tw.min} sampai ${tw.max}.`, `Does not fit in ${bits} bits. Signed range: ${tw.min} to ${tw.max}.`)}
            </p>
          )
        ) : (
          <p className="text-sm text-muted-foreground">{t('Ketik angka di atas.', 'Type a number above.')}</p>
        )}
        <p className="text-xs text-muted-foreground">
          {t(
            'Contoh: −1 di 8 bit adalah 11111111 (FF). Untuk membaca pola bit sebagai bilangan bertanda, pilih basis biner/hex lalu ketik polanya, mis. FF.',
            'Example: −1 in 8 bits is 11111111 (FF). To read a bit pattern as a signed number, pick binary/hex above and type the pattern, e.g. FF.',
          )}
        </p>
      </div>
    </div>
  )
}
