import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, FileDown, FileUp, Lock, Printer, Trash2, ImagePlus, X, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { PasswordInput } from '@/components/tool/PasswordInput'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { locale, useT } from '@/lib/i18n'
import { printElement } from '@/lib/print'
import { BadBackupError, BadPasswordError, buildBackup, createVault, openItem, parseBackup, sealItem, unlockVault, type Meta } from '../brankas/vault'
import { deleteRecord, getMeta, getRecords, putRecord, replaceAll, wipe } from './db'
import { MAX_PHOTOS, MOODS, allTags, blankEntry, dateKey, isEmpty, isKey, monthGrid, onThisDay, parseKey, parseTags, search, streak, toText, type Entry } from './journal'

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const enc = new TextEncoder()
const dec = new TextDecoder()

async function shrink(file: File): Promise<string> {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, 1280 / Math.max(img.width, img.height))
    const c = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
    c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
    const blob = await canvasBlob(c, 'image/jpeg', 0.8)
    return await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = () => rej(r.error)
      r.readAsDataURL(blob)
    })
  } finally {
    img.close()
  }
}

export default function Jurnal() {
  const t = useT()
  const [meta, setMeta] = useState<Meta | null | undefined>(undefined)
  const [key, setKey] = useState<CryptoKey | null>(null)
  const [entries, setEntries] = useState<Map<string, Entry>>(new Map())
  const [password, setPassword] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [understood, setUnderstood] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [day, setDay] = useState(() => dateKey(new Date()))
  const [draft, setDraft] = useState<Entry>(() => blankEntry(dateKey(new Date())))
  const [tagText, setTagText] = useState('')
  const [month, setMonth] = useState(() => ({ y: new Date().getFullYear(), m: new Date().getMonth() }))
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')
  const [saved, setSaved] = useState(true)
  const backupInput = useRef<HTMLInputElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const printArea = useRef<HTMLDivElement>(null)
  const today = dateKey(new Date())
  const fmtDate = useCallback((k: string) => parseKey(k).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), [])

  useEffect(() => {
    getMeta().then((m) => setMeta(m ?? null), () => {
      setMeta(null)
      setError(t('Penyimpanan browser tidak tersedia (mode privat?). Jurnal butuh IndexedDB.', 'Browser storage is unavailable (private mode?). The journal needs IndexedDB.'))
    })
  }, [t])

  const lock = useCallback(() => {
    setKey(null)
    setEntries(new Map())
    setPassword('')
    setConfirmPw('')
    setQ('')
    setTag('')
  }, [])
  useEffect(() => {
    const onHide = () => document.hidden && lock()
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [lock])

  async function guard(fn: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (e) {
      if (e instanceof BadPasswordError) setError(t('Kata sandi salah, atau data rusak.', 'Wrong password, or the data is damaged.'))
      else if (e instanceof BadBackupError) setError(t('File ini bukan cadangan jurnal (formatnya tidak dikenali).', "This isn't a journal backup (format not recognised)."))
      else setError(t('Gagal memproses. Coba lagi.', 'That failed. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const load = useCallback(async (k: CryptoKey) => {
    const map = new Map<string, Entry>()
    for (const r of await getRecords()) {
      const it = await openItem(k, r)
      const e = JSON.parse(dec.decode(it.data)) as Entry
      if (isKey(e.date)) map.set(e.date, { ...blankEntry(e.date), ...e })
    }
    setEntries(map)
    return map
  }, [])

  const open = useCallback((k: string, from: Map<string, Entry>) => {
    const e = from.get(k) ?? blankEntry(k)
    setDay(k)
    setDraft(e)
    setTagText(e.tags.map((x) => '#' + x).join(' '))
    setSaved(true)
    setMonth({ y: +k.slice(0, 4), m: +k.slice(5, 7) - 1 })
  }, [])

  const create = () =>
    guard(async () => {
      const { meta: m, key: k } = await createVault(password)
      await replaceAll(m, [])
      setMeta(m)
      setKey(k)
      setEntries(new Map())
      open(today, new Map())
      setPassword('')
      setConfirmPw('')
    })

  const unlock = () =>
    guard(async () => {
      if (!meta) return
      const k = await unlockVault(meta, password)
      const map = await load(k)
      setKey(k)
      open(today, map)
      setPassword('')
    })

  // Save the open day a moment after the last edit.
  const latest = useRef(draft)
  latest.current = draft
  useEffect(() => {
    if (!key || saved) return
    const id = setTimeout(() => {
      const e = { ...latest.current, tags: parseTags(tagText), updated: Date.now() }
      void (async () => {
        try {
          if (isEmpty(e)) await deleteRecord(e.date)
          else await putRecord({ ...(await sealItem(key, { name: e.date, type: 'entry', added: e.updated, data: enc.encode(JSON.stringify(e)) })), id: e.date })
          setEntries((m) => {
            const n = new Map(m)
            if (isEmpty(e)) n.delete(e.date)
            else n.set(e.date, e)
            return n
          })
          setSaved(true)
        } catch {
          setError(t('Gagal menyimpan catatan.', 'Could not save the entry.'))
        }
      })()
    }, 700)
    return () => clearTimeout(id)
  }, [draft, tagText, key, saved, t])

  const edit = (patch: Partial<Entry>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setSaved(false)
  }
  const go = (k: string) => {
    if (!saved) return
    open(k, entries)
  }

  const addPhotos = (files: FileList | null) =>
    guard(async () => {
      if (!files) return
      const room = MAX_PHOTOS - draft.photos.length
      const urls: string[] = []
      for (const f of [...files].slice(0, room)) urls.push(await shrink(f))
      if (urls.length) edit({ photos: [...draft.photos, ...urls] })
    })

  const backup = () =>
    guard(async () => {
      if (!meta) return
      downloadBlob(new Blob([buildBackup(meta, await getRecords()) as BlobPart], { type: 'application/octet-stream' }), `jurnal-${today}.twljurnal`)
    })

  const restore = (f: File) =>
    guard(async () => {
      const p = parseBackup(new Uint8Array(await f.arrayBuffer()))
      if (!window.confirm(t('Memulihkan akan MENGGANTI jurnal di browser ini dengan isi cadangan, dan kata sandi cadangan yang berlaku. Lanjutkan?', "Restoring REPLACES this browser's journal with the backup and its password. Continue?"))) return
      await replaceAll(p.meta, p.records)
      lock()
      setMeta(p.meta)
    })

  const reset = () => {
    if (!window.confirm(t('Hapus jurnal beserta SEMUA catatannya dari browser ini? Tidak bisa dibatalkan (kecuali kamu punya cadangan).', 'Delete the journal and ALL its entries from this browser? This cannot be undone (unless you have a backup).'))) return
    void guard(async () => {
      await wipe()
      lock()
      setMeta(null)
      setUnderstood(false)
    })
  }

  const list = useMemo(() => [...entries.values()], [entries])
  const dates = useMemo(() => new Set(list.map((e) => e.date)), [list])
  const tags = useMemo(() => allTags(list), [list])
  const past = useMemo(() => onThisDay(list, day), [list, day])
  const found = useMemo(() => (q.trim() || tag ? search(list, q, tag) : []), [list, q, tag])
  const moodName = (v: number) => {
    const m = MOODS.find((x) => x.value === v)
    return m ? `${m.emoji} ${t(m.id, m.en)}` : ''
  }
  const monthLabel = new Date(month.y, month.m, 1).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
  const days = [t('Sen', 'Mon'), t('Sel', 'Tue'), t('Rab', 'Wed'), t('Kam', 'Thu'), t('Jum', 'Fri'), t('Sab', 'Sat'), t('Min', 'Sun')]
  const shift = (n: number) => setMonth((x) => {
    const d = new Date(x.y, x.m + n, 1)
    return { y: d.getFullYear(), m: d.getMonth() }
  })

  const exportText = () => downloadBlob(new Blob([toText(list, fmtDate, moodName)], { type: 'text/plain' }), `jurnal-${today}.txt`)
  const exportPdf = () => {
    if (printArea.current) printElement(printArea.current)
  }

  if (meta === undefined) return error ? <ErrorNote message={error} /> : null

  const mismatch = confirmPw !== '' && confirmPw !== password
  const canCreate = password.length >= 8 && confirmPw === password && understood

  const hiddenInput = (
    <input
      ref={backupInput}
      type="file"
      accept=".twljurnal"
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (f) void restore(f)
      }}
    />
  )

  if (!key) {
    return (
      <div className="space-y-5">
        {error && <ErrorNote message={error} />}
        {!meta ? (
          <div className="space-y-4">
            <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              {t(
                'Baca dulu: kata sandi tidak disimpan di mana pun, termasuk di situs ini. Kalau lupa, jurnal TIDAK bisa dibuka lagi oleh siapa pun, dan tidak ada tombol "lupa kata sandi". Catatan hanya ada di browser ini; menghapus data situs atau ganti perangkat = hilang, jadi buat cadangan terenkripsi secara berkala.',
                'Read this first: the password is never stored anywhere, including on this site. If you forget it, nobody can open the journal again, and there is no "forgot password" button. Entries live only in this browser; clearing site data or switching device loses them, so make an encrypted backup now and then.',
              )}
            </p>
            <div className="space-y-4 rounded-2xl border bg-card p-4">
              <PasswordInput label={t('Kata sandi jurnal (min. 8 karakter)', 'Journal password (min. 8 characters)')} value={password} onChange={setPassword} autoComplete="new-password" />
              <PasswordInput label={t('Ulangi kata sandi', 'Repeat password')} value={confirmPw} onChange={setConfirmPw} autoComplete="new-password" invalid={mismatch} />
              {mismatch && <p className="text-xs text-destructive">{t('Dua kata sandi belum sama.', "The two passwords don't match.")}</p>}
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />
                {t('Saya mengerti: kata sandi yang lupa berarti catatan tidak bisa dipulihkan.', 'I understand: a forgotten password means the entries cannot be recovered.')}
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button disabled={!canCreate || busy} onClick={() => void create()}>
                <Lock />
                {busy ? t('Membuat…', 'Creating…') : t('Buat jurnal', 'Create journal')}
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => backupInput.current?.click()}>
                <FileUp />
                {t('Pulihkan dari cadangan', 'Restore from backup')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <PasswordInput label={t('Kata sandi jurnal', 'Journal password')} value={password} onChange={setPassword} autoComplete="current-password" autoFocus onEnter={() => void unlock()} />
            <div className="flex flex-wrap gap-2">
              <Button disabled={!password || busy} onClick={() => void unlock()}>
                {busy ? t('Membuka…', 'Opening…') : t('Buka jurnal', 'Open journal')}
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => backupInput.current?.click()}>
                <FileUp />
                {t('Pulihkan dari cadangan', 'Restore from backup')}
              </Button>
              <Button variant="ghost" disabled={busy} onClick={reset}>
                <Trash2 />
                {t('Hapus jurnal', 'Delete journal')}
              </Button>
            </div>
          </div>
        )}
        {hiddenInput}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground">
          {t(`${list.length} catatan · ${streak(dates, today)} hari beruntun`, `${list.length} entries · ${streak(dates, today)}-day streak`)}
          {' · '}
          {saved ? t('tersimpan (terenkripsi)', 'saved (encrypted)') : t('menyimpan…', 'saving…')}
        </p>
        <Button variant="ghost" size="sm" onClick={lock}>
          <Lock />
          {t('Kunci', 'Lock')}
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-[18rem_1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-3">
            <div className="mb-2 flex items-center justify-between">
              <button type="button" aria-label={t('Bulan sebelumnya', 'Previous month')} className="rounded-lg p-1.5 hover:bg-muted" onClick={() => shift(-1)}>
                <ChevronLeft className="size-4" />
              </button>
              <p className="text-sm font-medium capitalize">{monthLabel}</p>
              <button type="button" aria-label={t('Bulan berikutnya', 'Next month')} className="rounded-lg p-1.5 hover:bg-muted" onClick={() => shift(1)}>
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {days.map((d) => (
                <span key={d} className="py-1 text-muted-foreground">{d}</span>
              ))}
              {monthGrid(month.y, month.m).flat().map((k, i) =>
                k ? (
                  <button
                    key={k}
                    type="button"
                    onClick={() => go(k)}
                    className={`relative rounded-lg py-1.5 tabular-nums ${k === day ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted'} ${k === today && k !== day ? 'border border-brand-2/60' : ''}`}
                  >
                    {+k.slice(8)}
                    {dates.has(k) && k !== day && <span className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-brand-2" />}
                  </button>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>
            <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => go(today)}>
              {t('Hari ini', 'Today')}
            </Button>
          </div>

          <div className="space-y-2 rounded-2xl border bg-card p-3">
            <input className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari di catatan…', 'Search entries…')} aria-label={t('Cari', 'Search')} />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.slice(0, 16).map(([name, n]) => (
                  <button key={name} type="button" onClick={() => setTag(tag === name ? '' : name)} className={`rounded-full border px-2 py-0.5 text-xs ${tag === name ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted'}`}>
                    #{name} · {n}
                  </button>
                ))}
              </div>
            )}
            {(q.trim() || tag) && (
              <ul className="max-h-60 space-y-1 overflow-auto text-sm">
                {found.length === 0 && <li className="text-muted-foreground">{t('Tidak ada yang cocok.', 'No matches.')}</li>}
                {found.slice(0, 50).map((e) => (
                  <li key={e.date}>
                    <button type="button" className="w-full rounded-lg px-2 py-1 text-left hover:bg-muted" onClick={() => go(e.date)}>
                      <span className="text-xs text-muted-foreground">{e.date}</span> {e.mood ? MOODS[e.mood - 1].emoji : ''}
                      <span className="block truncate">{e.text || '…'}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <h2 className="text-base font-semibold capitalize">{fmtDate(day)}</h2>
            <div role="radiogroup" aria-label={t('Suasana hati', 'Mood')} className="flex gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={draft.mood === m.value}
                  title={t(m.id, m.en)}
                  onClick={() => edit({ mood: draft.mood === m.value ? 0 : m.value })}
                  className={`rounded-xl border px-3 py-2 text-xl ${draft.mood === m.value ? 'border-brand-2 bg-brand-fill/20' : 'hover:bg-muted'}`}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
            <textarea className={`${field} min-h-48`} value={draft.text} onChange={(e) => edit({ text: e.target.value })} placeholder={t('Apa yang terjadi hari ini?', 'What happened today?')} aria-label={t('Isi catatan', 'Entry text')} />
            <input
              className={field}
              value={tagText}
              onChange={(e) => {
                setTagText(e.target.value)
                setSaved(false)
              }}
              placeholder={t('Tag, mis. #kerja #keluarga', 'Tags, e.g. #work #family')}
              aria-label="Tag"
            />
            <div className="flex flex-wrap items-center gap-2">
              {draft.photos.map((p, i) => (
                <div key={i} className="relative">
                  <img src={p} alt="" className="size-20 rounded-lg border object-cover" />
                  <button type="button" aria-label={t('Hapus foto', 'Remove photo')} onClick={() => edit({ photos: draft.photos.filter((_, j) => j !== i) })} className="absolute -right-1.5 -top-1.5 rounded-full border bg-background p-0.5">
                    <X className="size-3" />
                  </button>
                </div>
              ))}
              {draft.photos.length < MAX_PHOTOS && (
                <Button variant="ghost" size="sm" disabled={busy} onClick={() => photoInput.current?.click()}>
                  <ImagePlus />
                  {t('Tambah foto', 'Add photo')}
                </Button>
              )}
              <input ref={photoInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void addPhotos(e.target.files); e.target.value = '' }} />
            </div>
          </div>

          {past.length > 0 && (
            <div className="space-y-2 rounded-2xl border bg-card p-4">
              <h3 className="text-sm font-semibold">{t('Hari ini di tahun lalu', 'On this day in earlier years')}</h3>
              {past.map((e) => (
                <button key={e.date} type="button" className="block w-full rounded-lg p-2 text-left text-sm hover:bg-muted" onClick={() => go(e.date)}>
                  <span className="text-xs text-muted-foreground">{e.date.slice(0, 4)} {e.mood ? MOODS[e.mood - 1].emoji : ''}</span>
                  <span className="block line-clamp-3 whitespace-pre-wrap">{e.text || '…'}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" disabled={!list.length || busy} onClick={exportPdf}>
              <Printer />
              {t('Cetak / simpan PDF', 'Print / save PDF')}
            </Button>
            <Button variant="ghost" size="sm" disabled={!list.length} onClick={exportText}>
              <Download />
              {t('Ekspor teks (tidak terenkripsi)', 'Export text (not encrypted)')}
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => void backup()}>
              <FileDown />
              {t('Cadangan terenkripsi', 'Encrypted backup')}
            </Button>
          </div>
        </div>
      </div>
      {hiddenInput}

      {/* Printed as the PDF: every entry, oldest first. */}
      <div ref={printArea} className="hidden print:block">
        <h1 className="mb-4 text-xl font-bold">{t('Jurnal Harian', 'Daily journal')}</h1>
        {[...list].sort((a, b) => (a.date < b.date ? -1 : 1)).map((e) => (
          <section key={e.date} className="mb-4 break-inside-avoid">
            <h2 className="text-sm font-semibold capitalize">{fmtDate(e.date)} {e.mood ? MOODS[e.mood - 1].emoji : ''} {e.tags.map((x) => '#' + x).join(' ')}</h2>
            <p className="whitespace-pre-wrap text-sm">{e.text}</p>
            <div className="flex flex-wrap gap-2">
              {e.photos.map((p, i) => (
                <img key={i} src={p} alt="" className="h-32" />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
