import { useMemo, useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { parseCurl, TARGETS, toCurl, type Req, type Target } from './curl'

const area =
  'w-full resize-y rounded-xl border bg-background p-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'
const field =
  'w-full rounded-lg border bg-background px-2 py-1.5 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

const SAMPLE = `curl -X POST 'https://api.example.com/v1/orders' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -d '{"sku":"A1","qty":2}'`

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']

export default function Curl() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [target, setTarget] = useState<Target>('fetch')

  const parsed = useMemo(() => {
    try {
      return { req: parseCurl(text), error: '' }
    } catch (e) {
      return { req: null, error: e instanceof Error ? e.message : String(e) }
    }
  }, [text])
  const req = parsed.req
  const run = TARGETS.find((x) => x.value === target)!.run
  const out = req ? run(req) : ''

  // Edit a field of the parsed request: the command above is rewritten from it.
  const update = (patch: Partial<Req>) => {
    if (!req) return
    const next = { ...req, ...patch }
    setText(toCurl(next))
  }

  return (
    <div className="space-y-5">
      <label className="block space-y-2 text-xs font-medium text-muted-foreground">
        <span className="block">{t('Perintah cURL (tempel dari DevTools → Copy as cURL, dokumentasi API, dsb.)', 'cURL command (paste from DevTools → Copy as cURL, API docs, etc.)')}</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          spellCheck={false}
          className={area + ' text-foreground'}
        />
      </label>

      {parsed.error && <ErrorNote message={parsed.error} />}

      {req && (
        <>
          <div className="space-y-3 rounded-xl border p-4">
            <h3 className="text-sm font-medium">{t('Permintaan (bisa diedit)', 'Request (editable)')}</h3>
            <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
              <select
                value={METHODS.includes(req.method) ? req.method : 'GET'}
                onChange={(e) => update({ method: e.target.value })}
                aria-label="Method"
                className={field}
              >
                {METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <input value={req.url} onChange={(e) => update({ url: e.target.value })} spellCheck={false} aria-label="URL" className={field} />
            </div>
            <label className="block space-y-1 text-xs text-muted-foreground">
              {t('Header (satu per baris, Nama: nilai)', 'Headers (one per line, Name: value)')}
              <textarea
                key={req.headers.length}
                defaultValue={req.headers.map(([k, v]) => `${k}: ${v}`).join('\n')}
                onBlur={(e) =>
                  update({
                    headers: e.target.value
                      .split('\n')
                      .map((l): [string, string] => [l.slice(0, Math.max(0, l.indexOf(':'))).trim(), l.slice(l.indexOf(':') + 1).trim()])
                      .filter(([k]) => k),
                  })
                }
                rows={3}
                spellCheck={false}
                className={field + ' text-foreground'}
              />
            </label>
            {req.form.length === 0 && (
              <label className="block space-y-1 text-xs text-muted-foreground">
                {t('Body', 'Body')}
                <textarea
                  key={req.body === null ? 'n' : 'b'}
                  defaultValue={req.body ?? ''}
                  onBlur={(e) => update({ body: e.target.value === '' ? null : e.target.value })}
                  rows={3}
                  spellCheck={false}
                  className={field + ' text-foreground'}
                />
              </label>
            )}
            <p className="text-xs text-muted-foreground">{t('Perubahan diterapkan saat kolom ditinggalkan.', 'Changes apply when you leave a field.')}</p>
          </div>

          <Segmented
            label={t('Jadikan kode', 'Turn into')}
            value={target}
            onChange={setTarget}
            options={TARGETS.map((x) => ({ value: x.value, label: x.label }))}
          />
          <div className="space-y-2">
            <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-3 text-xs">{out}</pre>
            <CopyButton text={out} variant="outline" />
          </div>
        </>
      )}
      <p className="text-xs text-muted-foreground">
        {t(
          'Perintah hanya dibaca sebagai teks, tidak pernah dijalankan dan tidak ada permintaan yang dikirim. Opsi yang tidak berpengaruh pada permintaan (-s, -L, --compressed…) diabaikan.',
          'The command is only read as text: nothing is run and no request is sent. Options that do not shape the request (-s, -L, --compressed…) are ignored.',
        )}
      </p>
    </div>
  )
}
