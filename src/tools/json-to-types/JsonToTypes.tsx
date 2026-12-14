import { useMemo, useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT, tr } from '@/lib/i18n'
import { generate, type Lang } from './gen'

const area =
  'w-full resize-y rounded-xl border bg-background p-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

const SAMPLE = `{
  "id": 1,
  "name": "Budi",
  "email": null,
  "tags": ["admin", "user"],
  "address": { "city": "Jakarta", "zip": "10110" },
  "orders": [
    { "sku": "A1", "qty": 2, "price": 15000.5 },
    { "sku": "B2", "qty": 1, "note": "hadiah" }
  ]
}`

const LANGS: { value: Lang; label: string }[] = [
  { value: 'ts', label: 'TypeScript' },
  { value: 'zod', label: 'Zod' },
  { value: 'go', label: 'Go' },
  { value: 'python', label: 'Python' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'csharp', label: 'C#' },
]

export default function JsonToTypes() {
  const t = useT()
  const [input, setInput] = useState(SAMPLE)
  const [lang, setLang] = useState<Lang>('ts')
  const [root, setRoot] = useState('Root')
  const [optional, setOptional] = useState(true)
  const [nullable, setNullable] = useState(true)
  const [tsType, setTsType] = useState(false)
  const [pydantic, setPydantic] = useState(false)

  const r = useMemo(() => {
    if (!input.trim()) return { out: '', error: '' }
    let value: unknown
    try {
      value = JSON.parse(input)
    } catch (e) {
      return { out: '', error: tr('JSON tidak valid: ', 'Invalid JSON: ') + (e instanceof Error ? e.message : String(e)) }
    }
    return { out: generate(value, { lang, root: root.trim() || 'Root', optional, nullable, tsType, pydantic }), error: '' }
  }, [input, lang, root, optional, nullable, tsType, pydantic])

  const check = (label: string, v: boolean, set: (b: boolean) => void) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  )

  return (
    <div className="space-y-5">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={10}
        spellCheck={false}
        aria-label="JSON"
        placeholder={t('Tempel JSON di sini…', 'Paste JSON here…')}
        className={area}
      />
      <Segmented label={t('Bahasa', 'Language')} value={lang} onChange={setLang} options={LANGS} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-2 text-sm">
          {t('Nama tipe utama', 'Root type name')}
          <input
            value={root}
            onChange={(e) => setRoot(e.target.value)}
            spellCheck={false}
            className="w-32 rounded-lg border bg-background px-2 py-1 font-mono text-sm"
          />
        </label>
        {check(t('Kunci yang tak selalu ada → opsional', 'Keys not always present → optional'), optional, setOptional)}
        {check(t('Tampilkan null', 'Keep null'), nullable, setNullable)}
        {lang === 'ts' && check(t('Pakai `type`, bukan `interface`', 'Use `type`, not `interface`'), tsType, setTsType)}
        {lang === 'python' && check('Pydantic', pydantic, setPydantic)}
      </div>

      {r.error && <ErrorNote message={r.error} />}
      {r.out && (
        <div className="space-y-2">
          <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-3 text-xs">{r.out}</pre>
          <CopyButton text={r.out} variant="outline" />
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {t(
          'Tipe dibaca dari contoh yang ditempel: elemen array digabung, jadi kunci yang hanya ada di sebagian elemen jadi opsional. Periksa hasilnya sebelum dipakai; contoh kecil tidak selalu mewakili semua kemungkinan data. JSON tidak dikirim ke mana pun.',
          'Types are read from the pasted sample: array items are merged, so keys found in only some items become optional. Review the output; a small sample may not show every shape. The JSON is never sent anywhere.',
        )}
      </p>
    </div>
  )
}
