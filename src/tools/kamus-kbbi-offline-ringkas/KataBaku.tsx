import { useMemo, useState } from 'react'
import { Wand2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { useT } from '@/lib/i18n'
import { ENTRIES, check, fixAll, lookup } from './words'

// Standard vs non-standard Indonesian spelling, offline: look a word up, or
// paste a text to see every non-standard spelling marked with its standard
// form, then fix them all at once and copy the result.

export default function KataBaku() {
  const t = useT()
  const [tab, setTab] = useState<'cek' | 'cari'>('cek')
  const [text, setText] = useState('Silahkan isi formulir ijin di kantor kami. Resiko keterlambatan jadual ditanggung pemohon, dan analisa akan kami kirim lewat email.')
  const [q, setQ] = useState('')
  const hits = useMemo(() => check(text), [text])
  const counts = useMemo(() => {
    const m = new Map<string, { right: string; n: number }>()
    for (const h of hits) {
      const k = h.word.toLowerCase()
      m.set(k, { right: h.right, n: (m.get(k)?.n ?? 0) + 1 })
    }
    return [...m]
  }, [hits])

  const marked = useMemo(() => {
    const out: (string | { w: string; r: string; k: number })[] = []
    let at = 0
    hits.forEach((h, k) => {
      out.push(text.slice(at, h.start), { w: h.word, r: h.right, k })
      at = h.end
    })
    out.push(text.slice(at))
    return out
  }, [hits, text])

  const s = q.trim().toLowerCase()
  const exact = s ? lookup(s) : undefined
  const isRight = s ? ENTRIES.some((e) => e.right.toLowerCase() === s) : false
  const list = s ? ENTRIES.filter((e) => e.wrong.toLowerCase().startsWith(s) || e.right.toLowerCase().startsWith(s)) : ENTRIES

  return (
    <div className="space-y-5">
      <Segmented label={t('Mode', 'Mode')} value={tab} onChange={setTab} options={[{ value: 'cek', label: t('Cek teks', 'Check a text') }, { value: 'cari', label: t(`Cari kata (${ENTRIES.length})`, `Look up (${ENTRIES.length})`) }]} />
      {tab === 'cek' ? (
        <>
          <textarea rows={6} className={inputCls} value={text} onChange={(e) => setText(e.target.value)} aria-label={t('Teks', 'Text')} placeholder={t('Tempel teks di sini…', 'Paste text here…')} />
          {text.trim() && (
            <div className="whitespace-pre-wrap rounded-xl border bg-muted/40 p-4 text-sm leading-relaxed">
              {marked.map((x, i) =>
                typeof x === 'string' ? (
                  <span key={i}>{x}</span>
                ) : (
                  <span key={i} title={`→ ${x.r}`}>
                    <mark className="rounded bg-red-500/15 px-0.5 text-red-700 line-through decoration-red-500/60 dark:text-red-300">{x.w}</mark>
                    <span className="ml-0.5 rounded bg-emerald-500/15 px-0.5 text-emerald-700 dark:text-emerald-300">{x.r}</span>
                  </span>
                ),
              )}
            </div>
          )}
          <p className="text-sm">
            {hits.length
              ? t(`${hits.length} kata tidak baku ditemukan.`, `${hits.length} non-standard spellings found.`)
              : text.trim() ? t('Tidak ada kata tidak baku dari daftar kami.', 'No non-standard spellings from our list.') : ''}
          </p>
          {counts.length > 0 && (
            <ul className="flex flex-wrap gap-1.5 text-xs">
              {counts.map(([w, v]) => (
                <li key={w} className="rounded-full border px-2.5 py-1"><s className="text-muted-foreground">{w}</s> → <b>{v.right}</b>{v.n > 1 && ` ×${v.n}`}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!hits.length} onClick={() => setText(fixAll(text, hits))} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Wand2 className="size-4" />{t('Perbaiki semua', 'Fix all')}</button>
            <CopyButton text={fixAll(text, hits)} label={t('Salin hasil perbaikan', 'Copy fixed text')} variant="outline" disabled={!text.trim()} />
          </div>
        </>
      ) : (
        <>
          <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Ketik kata, mis. resiko', 'Type a word, e.g. resiko')} aria-label={t('Cari kata', 'Look up a word')} />
          {s && (
            <p className="rounded-xl border p-3 text-sm">
              {exact
                ? <>{t('Tidak baku', 'Non-standard')}: <s>{q.trim()}</s> → {t('yang baku', 'standard')}: <b>{exact}</b></>
                : isRight
                  ? <>{t('Sudah baku', 'Already standard')}: <b>{q.trim()}</b></>
                  : t('Tidak ada di daftar ringkas ini. Cek KBBI lengkap untuk memastikan.', 'Not in this short list. Check the full KBBI to be sure.')}
            </p>
          )}
          <div className="grid max-h-[28rem] grid-cols-1 gap-x-6 overflow-y-auto text-sm sm:grid-cols-2">
            {list.map((e) => (
              <p key={e.wrong} className="flex justify-between border-b py-1"><s className="text-muted-foreground">{e.wrong}</s><b>{e.right}</b></p>
            ))}
          </div>
        </>
      )}
      <Note>{t('Daftar ringkas ejaan yang sering salah, disusun toowl mengikuti KBBI edisi VI dan EYD V; bukan produk resmi KBBI. Pemeriksaan berjalan di perangkat ini tanpa internet. Untuk arti kata dan entri lengkap, buka situs KBBI resmi.', 'A short list of commonly misspelled words, compiled by toowl following KBBI edition VI and EYD V; not an official KBBI product. Checking runs on this device without internet. For meanings and full entries, see the official KBBI site.')}</Note>
    </div>
  )
}
