import { useEffect, useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { SizeResult } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { componentName, svgoConfig, toDataUri, toJsx, type Preset } from './svg'

interface Item {
  name: string
  before: string
  after: string
  error?: string
}

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <!-- contoh -->
  <g id="layer1" fill="none" stroke="#000000" stroke-width="2.000" stroke-linecap="round">
    <circle cx="12.00000" cy="12.00000" r="9.00000"/>
    <path d="M 12.00000 7.00000 L 12.00000 12.00000 L 15.00000 14.00000"/>
  </g>
</svg>`

const blobUrl = (svg: string) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))

function Preview({ svg }: { svg: string }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const u = blobUrl(svg)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [svg])
  return <img src={url} alt="" className="mx-auto max-h-48 max-w-full" />
}

export default function OptimizeSvg() {
  const t = useT()
  const [preset, setPreset] = useState<Preset>('safe')
  const [precision, setPrecision] = useState(3)
  const [sources, setSources] = useState<{ name: string; text: string }[]>([{ name: 'contoh.svg', text: SAMPLE }])
  const [items, setItems] = useState<Item[]>([])
  const [sel, setSel] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = useRef(0)

  async function addFiles(files: File[]) {
    const read = await Promise.all(files.map(async (f) => ({ name: f.name, text: await f.text() })))
    setSources(read)
    setSel(0)
  }

  useEffect(() => {
    const id = ++run.current
    setBusy(true)
    ;(async () => {
      try {
        const { optimize } = await import('svgo/browser')
        const cfg = svgoConfig(preset, precision)
        const out = sources.map((s): Item => {
          try {
            return { name: s.name, before: s.text, after: optimize(s.text, cfg).data }
          } catch (e) {
            return { name: s.name, before: s.text, after: s.text, error: e instanceof Error ? e.message : String(e) }
          }
        })
        if (id === run.current) {
          setItems(out)
          setError('')
        }
      } catch (e) {
        if (id === run.current) setError(e instanceof Error ? e.message : String(e))
      } finally {
        if (id === run.current) setBusy(false)
      }
    })()
  }, [sources, preset, precision])

  const cur = items[Math.min(sel, items.length - 1)]
  const saveOne = (i: Item) => downloadBlob(new Blob([i.after], { type: 'image/svg+xml' }), i.name.replace(/\.svg$/i, '') + '.min.svg')
  async function saveAll() {
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    for (const i of items) zip.file(i.name.replace(/\.svg$/i, '') + '.min.svg', i.after)
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'svg-optimized.zip')
  }

  return (
    <div className="space-y-5">
      <FileDrop accept=".svg,image/svg+xml" multiple label={t('Tarik file .svg ke sini', 'Drop .svg files here')} onFiles={addFiles} />
      <div className="flex flex-wrap items-end gap-5">
        <Segmented
          label={t('Preset', 'Preset')}
          value={preset}
          onChange={setPreset}
          options={[
            { value: 'safe', label: t('Aman', 'Safe') },
            { value: 'aggressive', label: t('Agresif', 'Aggressive') },
          ]}
        />
        <Segmented
          label={t('Presisi angka', 'Number precision')}
          value={precision}
          onChange={setPrecision}
          options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))}
        />
        {busy && <Loader2 className="mb-2 size-4 animate-spin text-muted-foreground" />}
      </div>
      <p className="text-xs text-muted-foreground">
        {preset === 'safe'
          ? t('Aman: membuang komentar, metadata dan atribut kosong; id dan ukuran tetap, presisi minimal 3.', 'Safe: removes comments, metadata and empty attributes; ids and size stay, precision at least 3.')
          : t('Agresif: juga memperpendek id dan membuang width/height (viewBox tetap), presisi sesuai pilihan.', 'Aggressive: also shortens ids and drops width/height (viewBox stays), precision as chosen.')}
      </p>
      {error && <ErrorNote message={error} />}
      {items.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {items.map((i, n) => (
            <Button key={n} size="sm" variant={n === sel ? 'default' : 'outline'} onClick={() => setSel(n)}>
              {i.name}
            </Button>
          ))}
          <Button size="sm" variant="outline" onClick={saveAll}>
            <Download className="size-4" /> ZIP
          </Button>
        </div>
      )}
      {cur &&
        (cur.error ? (
          <ErrorNote message={`${cur.name}: ${cur.error}`} />
        ) : (
          <div className="space-y-4">
            <SizeResult before={new Blob([cur.before]).size} after={new Blob([cur.after]).size} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border bg-muted/40 p-3">
                <p className="mb-2 text-xs text-muted-foreground">{t('Sebelum', 'Before')}</p>
                <Preview svg={cur.before} />
              </div>
              <div className="rounded-xl border bg-muted/40 p-3">
                <p className="mb-2 text-xs text-muted-foreground">{t('Sesudah', 'After')}</p>
                <Preview svg={cur.after} />
              </div>
            </div>
            <pre className="max-h-64 overflow-auto rounded-xl border bg-card p-3 font-mono text-xs break-all whitespace-pre-wrap">{cur.after}</pre>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => saveOne(cur)}>
                <Download className="size-4" /> {t('Unduh SVG', 'Download SVG')}
              </Button>
              <CopyButton variant="outline" text={cur.after} label={t('Salin SVG', 'Copy SVG')} />
              <CopyButton variant="outline" text={`url("${toDataUri(cur.after)}")`} label={t('Salin data URI (CSS)', 'Copy data URI (CSS)')} />
              <CopyButton variant="outline" text={toJsx(cur.after, componentName(cur.name))} label={t('Salin komponen JSX', 'Copy JSX component')} />
            </div>
          </div>
        ))}
    </div>
  )
}
