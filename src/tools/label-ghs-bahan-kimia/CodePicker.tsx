import { useState } from 'react'
import { X } from 'lucide-react'
import { inputCls } from '@/components/tool/Form'
import { useLang, useT } from '@/lib/i18n'

/** Searchable picker for H or P statements; chosen codes show as removable chips. */
export function CodePicker({ label, list, value, onChange }: { label: string; list: [string, string, string][]; value: string[]; onChange: (v: string[]) => void }) {
  const t = useT()
  const en = useLang() === 'en'
  const [q, setQ] = useState('')
  const hits = q.trim() ? list.filter(([c, id, e]) => !value.includes(c) && `${c} ${id} ${e}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8) : []
  const text = (c: string) => { const r = list.find((x) => x[0] === c); return r ? (en ? r[2] : r[1]) : '' }
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {value.map((c) => (
          <span key={c} className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs" title={text(c)}>
            <b>{c}</b> <span className="max-w-56 truncate text-muted-foreground">{text(c)}</span>
            <button type="button" onClick={() => onChange(value.filter((x) => x !== c))} aria-label={t(`Hapus ${c}`, `Remove ${c}`)}><X className="size-3" /></button>
          </span>
        ))}
      </div>
      <div className="relative">
        <input className={`${inputCls} h-9 py-1 text-sm`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari kode atau kata, mis. H225 atau "mata"', 'Search code or word, e.g. H225 or "eye"')} aria-label={label} />
        {hits.length > 0 && (
          <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border bg-background shadow-lg">
            {hits.map(([c, id, e]) => <button key={c} type="button" onClick={() => { onChange([...value, c]); setQ('') }} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-muted"><b>{c}</b> {en ? e : id}</button>)}
          </div>
        )}
      </div>
    </div>
  )
}
