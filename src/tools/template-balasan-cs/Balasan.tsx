import { useMemo, useState } from 'react'
import { Download, MessageCircle, Pencil, Plus, RotateCcw, Trash2, Upload } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { rowId, useSaved } from '@/lib/use-saved'
import { getLang, useT } from '@/lib/i18n'
import { waNumber } from '@/tools/nota-laundry/receipt'
import { STARTER_EN, STARTER_ID, fill, variables, type Reply } from './templates'

// A customer-service reply library: saved replies grouped by category, found
// by search or a "/key" shortcut, with {placeholders} filled from a small
// form (values you use often, like the shop name, are remembered), then copied
// or opened in WhatsApp. Starts with a set of common replies; everything can
// be edited, and the library moves between devices as a JSON file.

interface Lib {
  replies: Reply[]
  /** Remembered placeholder values (shop name, agent). */
  fixed: Record<string, string>
}

const EMPTY: Reply = { id: '', title: '', category: '', key: '', body: '' }

export default function Balasan() {
  const t = useT()
  const [lib, setLib] = useSaved<Lib>('template-balasan-cs', () => ({ replies: getLang() === 'en' ? STARTER_EN : STARTER_ID, fixed: {} }))
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string>(lib.replies[0]?.id ?? '')
  const [vals, setVals] = useState<Record<string, string>>({})
  const [edit, setEdit] = useState<Reply | null>(null)
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState('')

  const found = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return lib.replies
    if (s.startsWith('/')) return lib.replies.filter((r) => r.key.toLowerCase().startsWith(s.slice(1)))
    return lib.replies.filter((r) => `${r.title} ${r.category} ${r.key} ${r.body}`.toLowerCase().includes(s))
  }, [q, lib.replies])
  const cats = [...new Set(found.map((r) => r.category || t('Lainnya', 'Other')))]
  const cur = lib.replies.find((r) => r.id === sel) ?? found[0]
  const vars = cur ? variables(cur.body) : []
  const value = (k: string) => vals[k] ?? lib.fixed[k] ?? ''
  const text = cur ? fill(cur.body, Object.fromEntries(vars.map((k) => [k, value(k)]))) : ''
  const missing = vars.filter((k) => !value(k).trim())

  const setVal = (k: string, v: string, remember: boolean) => {
    setVals({ ...vals, [k]: v })
    if (remember) setLib({ ...lib, fixed: { ...lib.fixed, [k]: v } })
  }
  const STICKY = /^(toko|shop|admin|agent|jam_kerja|hours|rekening|account|alamat|address)$/
  const saveEdit = () => {
    if (!edit || !edit.body.trim()) return
    const x = { ...edit, id: edit.id || rowId(), title: edit.title.trim() || edit.body.slice(0, 30), key: edit.key.replace(/^\//, '').trim() }
    setLib({ ...lib, replies: edit.id ? lib.replies.map((r) => (r.id === x.id ? x : r)) : [...lib.replies, x] })
    setSel(x.id)
    setEdit(null)
  }
  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text())
      const list: Reply[] = (Array.isArray(data) ? data : data.replies ?? []).filter((r: Reply) => r && typeof r.body === 'string').map((r: Reply) => ({ ...EMPTY, ...r, id: rowId() }))
      if (!list.length) throw new Error()
      setLib({ ...lib, replies: [...lib.replies, ...list] })
      setErr('')
    } catch {
      setErr(t('Berkas bukan pustaka balasan yang valid.', 'Not a valid reply library file.'))
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div className="space-y-2">
          <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari, atau ketik /resi', 'Search, or type /tracking')} aria-label={t('Cari balasan', 'Search replies')} />
          <div className="max-h-[26rem] space-y-3 overflow-y-auto pr-1">
            {cats.map((c) => (
              <div key={c}>
                <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{c}</p>
                <ul className="space-y-1">
                  {found.filter((r) => (r.category || t('Lainnya', 'Other')) === c).map((r) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => { setSel(r.id); setEdit(null) }} className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${cur?.id === r.id ? 'border-brand-2' : ''}`}>
                        <span className="block font-medium">{r.title}</span>
                        {r.key && <span className="font-mono text-[11px] text-muted-foreground">/{r.key}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {!found.length && <p className="text-sm text-muted-foreground">{t('Tidak ada yang cocok.', 'Nothing matches.')}</p>}
          </div>
          <button type="button" onClick={() => setEdit({ ...EMPTY, category: cur?.category ?? '' })} className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Balasan baru', 'New reply')}</button>
        </div>

        {edit ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t('Judul', 'Title')} numeric={false} value={edit.title} onChange={(v) => setEdit({ ...edit, title: v })} />
              <Field label={t('Kategori', 'Category')} numeric={false} value={edit.category} onChange={(v) => setEdit({ ...edit, category: v })} />
              <Field label={t('Pintasan (/…)', 'Shortcut (/…)')} numeric={false} value={edit.key} onChange={(v) => setEdit({ ...edit, key: v })} />
            </div>
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Isi balasan — pakai {nama}, {no_pesanan}, dst. untuk bagian yang berubah', 'Reply — use {name}, {order_no}, etc. for the parts that change')}
              <textarea rows={6} className={inputCls} value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
            </label>
            {variables(edit.body).length > 0 && <p className="text-xs text-muted-foreground">{t('Variabel', 'Placeholders')}: {variables(edit.body).map((v) => `{${v}}`).join(' ')}</p>}
            <div className="flex gap-2">
              <button type="button" onClick={saveEdit} disabled={!edit.body.trim()} className="h-9 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50">{t('Simpan', 'Save')}</button>
              <button type="button" onClick={() => setEdit(null)} className="h-9 rounded-lg border px-3 text-sm">{t('Batal', 'Cancel')}</button>
            </div>
          </div>
        ) : cur ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium">{cur.title}</p>
                <p className="text-xs text-muted-foreground">{cur.category}{cur.key && ` · /${cur.key}`}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setEdit(cur)} aria-label={t('Ubah', 'Edit')} className="rounded-lg border p-2"><Pencil className="size-4" /></button>
                <button type="button" onClick={() => { setLib({ ...lib, replies: lib.replies.filter((r) => r.id !== cur.id) }); setSel('') }} aria-label={t('Hapus', 'Delete')} className="rounded-lg border p-2 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </div>
            </div>
            {vars.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {vars.map((k) => (
                  <Field key={k} label={k.replace(/_/g, ' ')} numeric={false} value={value(k)} onChange={(v) => setVal(k, v, STICKY.test(k))} hint={STICKY.test(k) ? t('Diingat untuk balasan lain', 'Remembered for other replies') : undefined} />
                ))}
              </div>
            )}
            <div className="whitespace-pre-wrap rounded-xl border bg-muted/40 p-4 text-sm">{text}</div>
            {missing.length > 0 && <p className="text-xs text-amber-700 dark:text-amber-400">{t('Belum diisi', 'Still empty')}: {missing.map((k) => `{${k}}`).join(' ')}</p>}
            <div className="flex flex-wrap items-end gap-2">
              <CopyButton text={text} label={t('Salin balasan', 'Copy reply')} variant="outline" />
              <div className="w-40"><Field label={t('No. WhatsApp (opsional)', 'WhatsApp no. (optional)')} type="tel" value={phone} onChange={setPhone} /></div>
              <a href={`https://wa.me/${phone.trim() ? waNumber(phone) : ''}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><MessageCircle className="size-4" />WhatsApp</a>
              <button type="button" onClick={() => setVals({})} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground"><RotateCcw className="size-3.5" />{t('Kosongkan', 'Clear')}</button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t('Pilih balasan di kiri.', 'Pick a reply on the left.')}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-4">
        <button type="button" onClick={() => downloadBlob(new Blob([JSON.stringify({ replies: lib.replies }, null, 2)], { type: 'application/json' }), 'balasan-cs.json')} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Ekspor pustaka', 'Export library')}</button>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><Upload className="size-4" />{t('Impor', 'Import')}<input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = '' }} /></label>
        <button type="button" onClick={() => { if (confirm(t('Kembalikan ke balasan bawaan? Balasan buatanmu akan hilang.', 'Reset to the starter replies? Your own replies will be lost.'))) setLib({ replies: getLang() === 'en' ? STARTER_EN : STARTER_ID, fixed: lib.fixed }) }} className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground"><RotateCcw className="size-4" />{t('Balasan bawaan', 'Starter replies')}</button>
      </div>
      {err && <ErrorNote message={err} />}
      <Note>{t('Pustaka tersimpan di perangkat ini; pakai Ekspor/Impor untuk memindahkannya ke komputer lain atau berbagi dengan tim.', 'The library is saved on this device; use Export/Import to move it to another computer or share it with your team.')}</Note>
    </div>
  )
}
