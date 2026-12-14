import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { IconButton } from '@/components/tool/IconButton'
import { useT } from '@/lib/i18n'
import { buildUrl, parseUrl, type Parts } from './url'

const field =
  'w-full rounded-lg border bg-background px-2 py-1.5 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

const START = 'https://example.com:8080/produk/sepatu?q=sepatu%20lari&warna=hitam&warna=putih&utm_source=ig#ulasan'

export default function UrlParser() {
  const t = useT()
  const [text, setText] = useState(START)
  const [parts, setParts] = useState<Parts | null>(() => parseUrl(START))
  const [error, setError] = useState('')

  function onText(v: string) {
    setText(v)
    if (!v.trim()) {
      setParts(null)
      setError('')
      return
    }
    try {
      setParts(parseUrl(v))
      setError('')
    } catch (e) {
      setParts(null)
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  function edit(patch: Partial<Parts>) {
    if (!parts) return
    const next = { ...parts, ...patch }
    setParts(next)
    setText(buildUrl(next))
  }

  const setQ = (i: number, col: 0 | 1, v: string) =>
    edit({ query: parts!.query.map((row, j): [string, string] => (j === i ? (col === 0 ? [v, row[1]] : [row[0], v]) : row)) })

  const simple: { key: keyof Parts; label: string }[] = [
    { key: 'protocol', label: t('Protokol', 'Protocol') },
    { key: 'username', label: t('Pengguna', 'Username') },
    { key: 'password', label: t('Kata sandi', 'Password') },
    { key: 'host', label: 'Host' },
    { key: 'port', label: 'Port' },
    { key: 'path', label: t('Path', 'Path') },
    { key: 'hash', label: t('Fragmen (#)', 'Fragment (#)') },
  ]

  return (
    <div className="space-y-5">
      <label className="block space-y-2 text-xs font-medium text-muted-foreground">
        <span className="block">URL</span>
        <textarea
          value={text}
          onChange={(e) => onText(e.target.value)}
          rows={3}
          spellCheck={false}
          placeholder="https://contoh.com/path?kunci=nilai#bagian"
          className="w-full resize-y rounded-xl border bg-background p-3 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {error && <ErrorNote message={error} />}

      {parts && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {simple.map((f) => (
              <label key={f.key} className="block space-y-1 text-xs text-muted-foreground">
                {f.label}
                <input
                  value={parts[f.key] as string}
                  onChange={(e) => edit({ [f.key]: e.target.value } as Partial<Parts>)}
                  spellCheck={false}
                  className={field + ' text-foreground'}
                />
              </label>
            ))}
          </div>

          <div className="space-y-2 rounded-xl border p-4">
            <h3 className="text-sm font-medium">{t('Parameter query', 'Query parameters')}</h3>
            {parts.query.length === 0 && <p className="text-sm text-muted-foreground">{t('Tidak ada parameter.', 'No parameters.')}</p>}
            {parts.query.map(([k, v], i) => (
              <div key={i} className="flex items-center gap-2">
                <input value={k} onChange={(e) => setQ(i, 0, e.target.value)} spellCheck={false} aria-label={t('Kunci', 'Key')} placeholder={t('kunci', 'key')} className={field} />
                <input value={v} onChange={(e) => setQ(i, 1, e.target.value)} spellCheck={false} aria-label={t('Nilai', 'Value')} placeholder={t('nilai', 'value')} className={field} />
                <IconButton label={t('Hapus', 'Remove')} onClick={() => edit({ query: parts.query.filter((_, j) => j !== i) })}>
                  <Trash2 />
                </IconButton>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => edit({ query: [...parts.query, ['', '']] })}>
              <Plus />
              {t('Tambah parameter', 'Add parameter')}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t('Nilai ditampilkan sudah di-decode; saat URL disusun ulang, kunci dan nilai di-encode otomatis.', 'Values are shown decoded; when the URL is rebuilt, keys and values are encoded automatically.')}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">{t('URL hasil', 'Rebuilt URL')}</h3>
            <code className="block rounded-xl border bg-muted/40 p-3 text-xs break-all">{buildUrl(parts)}</code>
            <CopyButton text={buildUrl(parts)} variant="outline" />
          </div>
        </>
      )}
    </div>
  )
}
