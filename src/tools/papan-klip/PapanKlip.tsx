import { useMemo, useState } from 'react'
import { Check, ClipboardPaste, Copy, Pencil, Pin, PinOff, Plus, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BackupBar } from '@/components/tool/BackupBar'
import { SyncPanel } from '@/components/tool/SyncPanel'
import { collection, useCollection } from '@/lib/sync'
import { pageUrl } from '@/lib/route'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { COL, fill, looksSecret, matches, newId, placeholders, sortSnippets, type Snippet } from './snippets'

const store = collection<Snippet>(COL)
const inputCls =
  'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers / blocked permission: a hidden textarea and execCommand.
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

function Editor({ snippet, groups, onDone }: { snippet: Snippet; groups: string[]; onDone: () => void }) {
  const t = useT()
  const lang = useLang()
  const [v, setV] = useState(snippet)
  const secret = looksSecret(v.text)
  async function save() {
    if (!v.text.trim()) return
    await store.put(v.id, { ...v, label: v.label.trim(), group: v.group.trim(), updated: Date.now() })
    onDone()
  }
  return (
    <div className="space-y-3 rounded-xl border bg-muted/30 p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Judul (opsional)', 'Title (optional)')}
          <input value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })} className={inputCls} placeholder={t('Rekening BCA', 'Bank details')} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Grup', 'Group')}
          <input value={v.group} onChange={(e) => setV({ ...v, group: e.target.value })} className={inputCls} list="papan-klip-groups" placeholder={t('Jualan', 'Work')} />
          <datalist id="papan-klip-groups">
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
        </label>
      </div>
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Teks', 'Text')}
        <textarea
          autoFocus
          rows={5}
          value={v.text}
          onChange={(e) => setV({ ...v, text: e.target.value })}
          className={inputCls}
          placeholder={t('Halo kak {{nama}}, pesanan {{produk}} sudah dikirim hari ini ({{tanggal}}).', 'Hi {{name}}, your {{item}} order shipped today ({{date}}).')}
        />
      </label>
      <p className="text-xs text-muted-foreground">
        {t(
          'Tulis {{nama}} untuk isian yang diminta saat menyalin. {{tanggal}}, {{jam}}, dan {{hari}} terisi otomatis.',
          'Write {{name}} for a blank you fill in when copying. {{date}}, {{time}} and {{day}} fill themselves.',
        )}
      </p>
      {secret && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
          {t('Ini terlihat seperti kata sandi, PIN, atau nomor kartu. Simpan yang rahasia di ', 'This looks like a password, PIN or card number. Keep secrets in ')}
          <a className="font-medium underline" href={pageUrl('brankas', lang)}>
            {t('Brankas Dokumen', 'Document Vault')}
          </a>
          {t(' yang terenkripsi, bukan di sini.', ', which is encrypted, not here.')}
        </p>
      )}
      <div className="flex gap-2">
        <Button onClick={() => void save()} disabled={!v.text.trim()} className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
          <Check /> {t('Simpan', 'Save')}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          {t('Batal', 'Cancel')}
        </Button>
      </div>
    </div>
  )
}

function FillIn({ snippet, onClose }: { snippet: Snippet; onClose: (copied: boolean) => void }) {
  const t = useT()
  const keys = placeholders(snippet.text)
  const [values, setValues] = useState<Record<string, string>>({})
  const preview = fill(snippet.text, values)
  return (
    <form
      className="space-y-3 rounded-xl border border-brand-2/40 bg-muted/30 p-3"
      onSubmit={async (e) => {
        e.preventDefault()
        onClose(await writeClipboard(preview))
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {keys.map((k, i) => (
          <label key={k} className="space-y-1 text-xs font-medium text-muted-foreground">
            {k}
            <input autoFocus={i === 0} value={values[k] ?? ''} onChange={(e) => setValues({ ...values, [k]: e.target.value })} className={inputCls} />
          </label>
        ))}
      </div>
      <p className="whitespace-pre-wrap rounded-lg bg-background p-2 text-sm">{preview}</p>
      <div className="flex gap-2">
        <Button type="submit" className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
          <Copy /> {t('Salin', 'Copy')}
        </Button>
        <Button type="button" variant="ghost" onClick={() => onClose(false)}>
          {t('Batal', 'Cancel')}
        </Button>
      </div>
    </form>
  )
}

/** Saved snippets with one-tap copy, groups, search and {{placeholders}}; synced between devices when paired. */
export default function PapanKlip() {
  const t = useT()
  const [snippets, loaded] = useCollection<Snippet>(COL)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [editing, setEditing] = useState<Snippet | null>(null)
  const [filling, setFilling] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  const groups = useMemo(() => [...new Set(snippets.map((s) => s.group).filter(Boolean))].sort(), [snippets])
  const shown = sortSnippets(snippets.filter((s) => (!group || s.group === group) && matches(s, query)))

  const blank = (text = ''): Snippet => ({ id: newId(), label: '', text, group, pinned: false, uses: 0, updated: Date.now() })

  async function copy(s: Snippet) {
    if (placeholders(s.text).length) return setFilling(s.id)
    if (await writeClipboard(fill(s.text, {}))) done(s)
  }
  function done(s: Snippet) {
    setCopied(s.id)
    window.setTimeout(() => setCopied((c) => (c === s.id ? null : c)), 1500)
    void store.put(s.id, { ...s, uses: s.uses + 1 })
  }

  async function pasteNew() {
    setMsg('')
    try {
      const text = await navigator.clipboard.readText()
      if (text.trim()) setEditing(blank(text))
      else setMsg(t('Clipboard kosong.', 'The clipboard is empty.'))
    } catch {
      setMsg(t('Browser tidak mengizinkan membaca clipboard. Tempel manual dengan Ctrl/⌘+V.', "The browser didn't allow reading the clipboard. Paste by hand with Ctrl/⌘+V."))
      setEditing(blank())
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setEditing(blank())} className="bg-brand-fill text-brand-ink hover:bg-brand-fill/90">
          <Plus /> {t('Teks baru', 'New snippet')}
        </Button>
        <Button variant="outline" onClick={() => void pasteNew()}>
          <ClipboardPaste /> {t('Simpan isi clipboard', 'Save clipboard')}
        </Button>
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Cari…', 'Search…')} className={`${inputCls} pl-9`} />
        </div>
      </div>
      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}

      {groups.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {['', ...groups].map((g) => (
            <button
              key={g || '*'}
              type="button"
              onClick={() => setGroup(g)}
              className={cn('rounded-full border px-3 py-1 text-sm', group === g ? 'border-brand-2 bg-brand-2/15 font-medium' : 'text-muted-foreground hover:text-foreground')}
            >
              {g || t('Semua', 'All')}
            </button>
          ))}
        </div>
      )}

      {editing && !snippets.some((s) => s.id === editing.id) && <Editor snippet={editing} groups={groups} onDone={() => setEditing(null)} />}

      {loaded && !snippets.length && !editing && (
        <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          {t(
            'Belum ada teks. Simpan teks yang sering kamu ketik: nomor rekening, alamat, balasan chat, template pesan.',
            'No snippets yet. Save text you type often: bank details, addresses, chat replies, message templates.',
          )}
        </div>
      )}

      <ul className="space-y-2">
        {shown.map((s) =>
          editing?.id === s.id ? (
            <li key={s.id}>
              <Editor snippet={editing} groups={groups} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={s.id} className="rounded-xl border">
              <div className="flex items-start gap-2 p-2">
                <button
                  type="button"
                  onClick={() => void copy(s)}
                  className="min-w-0 flex-1 rounded-lg p-1.5 text-left transition-colors hover:bg-muted"
                  aria-label={t(`Salin ${s.label || s.text.slice(0, 30)}`, `Copy ${s.label || s.text.slice(0, 30)}`)}
                >
                  <span className="flex items-center gap-2">
                    {s.pinned && <Pin className="size-3 shrink-0 text-brand-2" />}
                    {s.label && <span className="truncate font-medium">{s.label}</span>}
                    {s.group && <span className="shrink-0 font-mono text-[11px] text-muted-foreground uppercase">{s.group}</span>}
                    {copied === s.id && (
                      <span className="ml-auto shrink-0 text-xs font-medium text-brand-2">
                        <Check className="inline size-3" /> {t('Tersalin', 'Copied')}
                      </span>
                    )}
                  </span>
                  <span className={cn('mt-0.5 line-clamp-3 text-sm whitespace-pre-wrap', s.label && 'text-muted-foreground')}>{s.text}</span>
                </button>
                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <Button variant="ghost" size="icon" aria-label={s.pinned ? t('Lepas sematan', 'Unpin') : t('Sematkan', 'Pin')} onClick={() => void store.put(s.id, { ...s, pinned: !s.pinned })}>
                    {s.pinned ? <PinOff /> : <Pin />}
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={t('Ubah', 'Edit')} onClick={() => setEditing(s)}>
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('Hapus', 'Delete')}
                    onClick={() => window.confirm(t('Hapus teks ini?', 'Delete this snippet?')) && void store.remove(s.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              {filling === s.id && (
                <div className="px-2 pb-2">
                  <FillIn
                    snippet={s}
                    onClose={(ok) => {
                      setFilling(null)
                      if (ok) done(s)
                    }}
                  />
                </div>
              )}
            </li>
          ),
        )}
      </ul>
      {query && !shown.length && snippets.length > 0 && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <X className="size-4" /> {t('Tidak ada yang cocok.', 'Nothing matches.')}
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          'Ketuk teks untuk menyalin. Teks disimpan di perangkat ini (dan di perangkatmu yang lain kalau sinkron diaktifkan, terenkripsi). Jangan simpan kata sandi atau PIN di sini.',
          'Tap a snippet to copy it. Snippets stay on this device (and on your other devices if sync is on, encrypted). Don’t keep passwords or PINs here.',
        )}
      </p>
      {loaded && (
        <BackupBar<Snippet[]>
          tool={COL}
          hasData={snippets.length > 0}
          getData={() => snippets}
          onRestore={async (data) => {
            await store.remove(...snippets.map((x) => x.id))
            await store.putMany(data.map((x) => ({ id: x.id, v: x })))
          }}
        />
      )}
      <SyncPanel toolName={t('Papan Klip', 'Clipboard Snippets')} />
    </div>
  )
}
