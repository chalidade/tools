import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FilePlus2, Play, Trash2 } from 'lucide-react'
import type { EditorView } from '@codemirror/view'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useLang, useT } from '@/lib/i18n'
import { localStore, newId, safeFileName } from '@/lib/local-store'
import { previewDoc, singleHtml, starterFor, zipIndex, type Project } from './doc'
import type { Lang } from './editor'

const store = localStore<Project>('tools-playground')
const TOKEN = 'pg-' + Math.random().toString(36).slice(2)

function Pane({ lang, value, onChange, active }: { lang: Lang; value: string; onChange: (v: string) => void; active: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const cb = useRef(onChange)
  cb.current = onChange
  const first = useRef(value)

  useEffect(() => {
    let dead = false
    let v: EditorView | null = null
    void import('./editor').then((m) => {
      if (dead || !host.current) return
      v = m.createEditor(host.current, lang, first.current, (x) => cb.current(x))
      view.current = v
    })
    return () => {
      dead = true
      v?.destroy()
      view.current = null
    }
  }, [lang])

  // A different project loaded: replace the text without recreating the editor.
  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) void import('./editor').then((m) => view.current && m.setDoc(view.current, value))
  }, [value])

  return <div ref={host} className={`h-72 overflow-hidden rounded-xl border bg-card ${active ? '' : 'hidden'} lg:block`} />
}

export default function Playground() {
  const t = useT()
  const lang = useLang()
  const [project, setProject] = useState<Project>({ id: newId(), createdAt: Date.now(), name: t('Proyek baru', 'New project'), ...starterFor(lang) })
  const [saved, setSaved] = useState<Project[]>([])
  const [shown, setShown] = useState(project)
  const [tab, setTab] = useState<Lang>('html')
  const [log, setLog] = useState<{ k: string; m: string }[]>([])
  const [error, setError] = useState('')
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    store.list().then(setSaved).catch(() => {})
  }, [])

  // Preview follows the code a moment after typing stops.
  useEffect(() => {
    const id = setTimeout(() => {
      setLog([])
      setShown(project)
    }, 450)
    return () => clearTimeout(id)
  }, [project])

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return
      const d = e.data as { t?: string; k?: string; m?: string } | null
      if (d && d.t === TOKEN && typeof d.m === 'string') setLog((l) => [...l.slice(-199), { k: d.k ?? 'log', m: d.m! }])
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])

  const srcDoc = useMemo(() => previewDoc(shown, TOKEN), [shown])
  const set = (patch: Partial<Project>) => setProject((p) => ({ ...p, ...patch }))

  async function save() {
    try {
      await store.save(project)
      setSaved(await store.list())
      setError('')
    } catch {
      setError(t('Tidak bisa menyimpan di perangkat ini.', 'Could not save on this device.'))
    }
  }
  async function remove(id: string) {
    await store.remove(id).catch(() => {})
    setSaved(await store.list())
  }
  const fresh = () => setProject({ id: newId(), createdAt: Date.now(), name: t('Proyek baru', 'New project'), ...starterFor(lang) })
  const base = safeFileName(project.name) || 'proyek'
  async function zip() {
    const { default: JSZip } = await import('jszip')
    const z = new JSZip()
    z.file('index.html', zipIndex(project).replace('__BODY__', project.html))
    z.file('style.css', project.css)
    z.file('script.js', project.js)
    downloadBlob(await z.generateAsync({ type: 'blob' }), `${base}.zip`)
  }

  const labels: [Lang, string][] = [
    ['html', 'HTML'],
    ['css', 'CSS'],
    ['js', 'JS'],
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t('Nama proyek', 'Project name')}
          value={project.name}
          onChange={(e) => set({ name: e.target.value })}
        />
        <Button variant="outline" onClick={save}>
          {t('Simpan di perangkat', 'Save on device')}
        </Button>
        <Button variant="outline" onClick={fresh}>
          <FilePlus2 className="size-4" /> {t('Baru', 'New')}
        </Button>
        <Button variant="outline" onClick={() => downloadBlob(new Blob([singleHtml(project)], { type: 'text/html' }), `${base}.html`)}>
          <Download className="size-4" /> HTML
        </Button>
        <Button variant="outline" onClick={zip}>
          <Download className="size-4" /> ZIP
        </Button>
      </div>
      {error && <ErrorNote message={error} />}

      <div className="lg:hidden">
        <Segmented label={t('Editor', 'Editor')} value={tab} onChange={setTab} options={labels.map(([value, label]) => ({ value, label }))} />
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {labels.map(([l, name]) => (
          <div key={l} className={`space-y-1 ${tab === l ? '' : 'max-lg:hidden'}`}>
            <p className="hidden font-mono text-xs text-muted-foreground lg:block">{name}</p>
            <Pane lang={l} value={project[l]} active onChange={(v) => set({ [l]: v } as Partial<Project>)} />
          </div>
        ))}
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Play className="size-3" /> {t('Pratinjau (terisolasi, tanpa akses ke halaman ini)', 'Preview (isolated, no access to this page)')}
        </p>
        <iframe ref={frame} title={t('Pratinjau', 'Preview')} sandbox="allow-scripts allow-modals allow-forms" srcDoc={srcDoc} className="h-80 w-full rounded-xl border bg-white" />
      </div>

      <div className="rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-3 py-1.5">
          <span className="font-mono text-xs text-muted-foreground">console</span>
          <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setLog([])}>
            {t('Bersihkan', 'Clear')}
          </button>
        </div>
        <div className="max-h-40 overflow-auto p-3 font-mono text-xs">
          {log.length === 0 && <p className="text-muted-foreground">{t('Keluaran console.log dan error tampil di sini.', 'console.log output and errors show up here.')}</p>}
          {log.map((l, i) => (
            <p key={i} className={`whitespace-pre-wrap ${l.k === 'error' ? 'text-destructive' : l.k === 'warn' ? 'text-amber-500' : ''}`}>
              {l.m}
            </p>
          ))}
        </div>
      </div>

      {saved.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Proyek tersimpan di perangkat ini', 'Projects saved on this device')}</p>
          <ul className="divide-y rounded-xl border">
            {saved.map((p) => (
              <li key={p.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                <button className="min-w-0 flex-1 truncate text-left hover:underline" onClick={() => setProject(p)}>
                  {p.name}
                </button>
                <button aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-destructive" onClick={() => remove(p.id)}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {t('Tidak ada library yang dimuat dari CDN. Kode berjalan di iframe terisolasi dan proyek hanya disimpan di perangkatmu.', 'No libraries are loaded from a CDN. Code runs in an isolated iframe and projects stay on your device.')}
      </p>
    </div>
  )
}
