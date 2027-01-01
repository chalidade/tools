import { useEffect, useMemo, useState } from 'react'
import { Copy, Link2, MessageCircle, Plus, ShoppingBasket, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { useWakeLock } from '@/lib/alarm'
import { locale, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'
import { INCOMING_KEY, decodeList, encodeList, grouped, lineTotal, parseLine, toText, total, type Item } from './shop'

interface Store {
  items: Item[]
  groups: string[]
  /** Names bought before, with how often. */
  history: Record<string, { n: number; unit: string; price: number; group: string }>
}

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const num = (s: string) => {
  const n = parseFloat(s.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : 0
}

export default function DaftarBelanja() {
  const t = useT()
  const [store, setStore] = useSaved<Store>('tools:daftar-belanja', () => ({ items: [], groups: [], history: {} }), (s, blank) => {
    const x = s as Partial<Store> | null
    return { items: Array.isArray(x?.items) ? x.items : [], groups: Array.isArray(x?.groups) ? x.groups : [], history: x?.history ?? blank.history }
  })
  const [line, setLine] = useState('')
  const [group, setGroup] = useState('')
  const [shopping, setShopping] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [incoming, setIncoming] = useState<Item[] | null>(null)
  const { items, groups, history } = store
  useWakeLock(shopping)

  const money = (n: number) => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

  // A list opened from a share link (#l=…) or handed over by Buku Resep waits for a yes before it touches yours.
  useEffect(() => {
    void (async () => {
      try {
        const m = location.hash.match(/^#l=([\w-]+)/)
        if (m) {
          setIncoming(await decodeList(m[1], rowId))
          history_clear()
          return
        }
        const raw = localStorage.getItem(INCOMING_KEY)
        if (raw) {
          localStorage.removeItem(INCOMING_KEY)
          const rows = JSON.parse(raw) as { name: string; qty?: number; unit?: string }[]
          setIncoming(rows.slice(0, 300).map((r) => ({ id: rowId(), name: String(r.name), qty: r.qty && r.qty > 0 ? r.qty : 1, unit: r.unit ?? '', price: 0, group: t('Dari resep', 'From recipes'), done: false })))
        }
      } catch {
        setError(t('Link daftar ini rusak atau terpotong.', 'This list link is damaged or cut off.'))
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  function history_clear() {
    try {
      window.history.replaceState(null, '', location.pathname + location.search)
    } catch {
      /* ignore */
    }
  }

  const addItems = (add: Item[]) =>
    setStore((s) => {
      const hist = { ...s.history }
      const gs = [...s.groups]
      for (const i of add) {
        const k = i.name.toLowerCase()
        hist[k] = { n: (hist[k]?.n ?? 0) + 1, unit: i.unit, price: i.price || hist[k]?.price || 0, group: i.group }
        if (i.group && !gs.includes(i.group)) gs.push(i.group)
      }
      const keys = Object.keys(hist)
      if (keys.length > 300) for (const k of keys.sort((a, b) => hist[a].n - hist[b].n).slice(0, keys.length - 300)) delete hist[k]
      return { items: [...s.items, ...add], groups: gs, history: hist }
    })

  const submit = () => {
    const p = parseLine(line)
    if (!p) return
    const known = history[p.name.toLowerCase()]
    addItems([{ id: rowId(), ...p, unit: p.unit || known?.unit || '', price: known?.price ?? 0, group: group || known?.group || '', done: false }])
    setLine('')
  }
  const patch = (id: string, ch: Partial<Item>) => setStore((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...ch } : i)) }))
  const remove = (id: string) => setStore((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }))

  const often = useMemo(
    () => Object.entries(history).filter(([k]) => !items.some((i) => i.name.toLowerCase() === k)).sort((a, b) => b[1].n - a[1].n).slice(0, 10),
    [history, items],
  )
  const sections = useMemo(() => grouped(items), [items])
  const left = items.filter((i) => !i.done)
  const text = (withPrice: boolean) => toText(items, t('Daftar belanja', 'Shopping list'), money, withPrice)

  async function copyLink() {
    try {
      const code = await encodeList(items)
      const url = `${location.origin}${location.pathname}#l=${code}`
      await navigator.clipboard.writeText(url)
      setMsg(url.length > 1800 ? t('Link disalin (panjang; kalau tidak terbuka di WhatsApp, kirim sebagai teks).', 'Link copied (long; if it does not open in a chat app, send it as text).') : t('Link disalin. Siapa pun yang membukanya melihat daftar ini.', 'Link copied. Anyone who opens it sees this list.'))
    } catch {
      setMsg(t('Tidak bisa menyalin di browser ini.', 'Copy is not available in this browser.'))
    }
  }

  return (
    <div className="space-y-5">
      {error && <ErrorNote message={error} />}
      {incoming && (
        <div className="space-y-2 rounded-2xl border border-brand-2/50 bg-card p-4 text-sm">
          <p className="font-medium">{t(`Ada daftar masuk: ${incoming.length} barang.`, `A list came in: ${incoming.length} items.`)}</p>
          <p className="text-muted-foreground">{incoming.slice(0, 6).map((i) => i.name).join(', ')}{incoming.length > 6 ? '…' : ''}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { addItems(incoming); setIncoming(null) }}>{t('Tambahkan ke daftarku', 'Add to my list')}</Button>
            <Button size="sm" variant="ghost" onClick={() => setIncoming(null)}>{t('Abaikan', 'Ignore')}</Button>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-2xl border bg-card p-4">
        <div className="flex flex-wrap gap-2">
          <input
            className={`${field} min-w-48 flex-1`}
            value={line}
            onChange={(e) => setLine(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder={t('mis. 2 kg beras, telur 10, gula', 'e.g. 2 kg rice, eggs 10, sugar')}
            aria-label={t('Barang', 'Item')}
          />
          <input className={`${field} w-40`} value={group} onChange={(e) => setGroup(e.target.value)} placeholder={t('Toko / kategori', 'Store / category')} aria-label={t('Toko atau kategori', 'Store or category')} list="belanja-groups" />
          <datalist id="belanja-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
          <Button onClick={submit}><Plus />{t('Tambah', 'Add')}</Button>
        </div>
        {often.length > 0 && (
          <div className="flex flex-wrap gap-1.5 text-xs">
            <span className="py-0.5 text-muted-foreground">{t('Sering dibeli', 'Often bought')}:</span>
            {often.map(([k, v]) => (
              <button key={k} type="button" className="rounded-full border px-2.5 py-0.5 hover:bg-muted" onClick={() => addItems([{ id: rowId(), name: k, qty: 1, unit: v.unit, price: v.price, group: v.group, done: false }])}>
                + {k}
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          <ShoppingBasket className="mx-auto mb-2 size-6" />
          {t('Daftarmu kosong. Ketik barang di atas, misalnya "2 kg beras".', 'Your list is empty. Type an item above, e.g. "2 kg rice".')}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p>
              {t(`${left.length} dari ${items.length} barang belum dibeli`, `${left.length} of ${items.length} items left`)} · <b>{t('Perkiraan', 'Estimate')} {money(total(left))}</b>
            </p>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={shopping} onChange={(e) => setShopping(e.target.checked)} />
              {t('Mode belanja (layar tetap menyala)', 'Shopping mode (screen stays on)')}
            </label>
          </div>
          {sections.map((s) => (
            <section key={s.group} className="rounded-2xl border bg-card p-3">
              <h3 className="mb-1 text-sm font-semibold">{s.group || t('Tanpa kategori', 'No category')}</h3>
              <ul className="divide-y">
                {s.items.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-2 py-2">
                    <input type="checkbox" className="size-5" checked={i.done} onChange={(e) => patch(i.id, { done: e.target.checked })} aria-label={i.name} />
                    <span className={`min-w-28 flex-1 text-sm ${i.done ? 'text-muted-foreground line-through' : ''}`}>{i.name}</span>
                    {!shopping && (
                      <>
                        <input className={`${field} w-16 px-2 py-1`} inputMode="decimal" defaultValue={String(i.qty).replace('.', ',')} onBlur={(e) => patch(i.id, { qty: num(e.target.value) || 1 })} aria-label={t('Jumlah', 'Quantity')} />
                        <input className={`${field} w-20 px-2 py-1`} defaultValue={i.unit} onBlur={(e) => patch(i.id, { unit: e.target.value })} placeholder={t('satuan', 'unit')} aria-label={t('Satuan', 'Unit')} />
                        <input className={`${field} w-24 px-2 py-1`} inputMode="numeric" defaultValue={i.price || ''} onBlur={(e) => patch(i.id, { price: num(e.target.value) })} placeholder={t('harga', 'price')} aria-label={t('Harga satuan (Rp)', 'Unit price (IDR)')} />
                      </>
                    )}
                    {shopping && <span className="text-xs text-muted-foreground">{i.qty} {i.unit}</span>}
                    <span className="w-24 text-right text-xs tabular-nums text-muted-foreground">{i.price ? money(lineTotal(i)) : ''}</span>
                    <button type="button" aria-label={t('Hapus', 'Delete')} className="rounded p-1 text-muted-foreground hover:bg-muted" onClick={() => remove(i.id)}><Trash2 className="size-4" /></button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(text(true))}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-medium text-white">
              <MessageCircle className="size-4" />{t('Kirim ke WhatsApp', 'Send on WhatsApp')}
            </a>
            <Button variant="ghost" onClick={() => void copyLink()}><Link2 />{t('Salin link daftar', 'Copy list link')}</Button>
            <Button variant="ghost" onClick={() => navigator.clipboard.writeText(text(true)).then(() => setMsg(t('Teks disalin.', 'Text copied.')), () => setMsg(t('Tidak bisa menyalin di browser ini.', 'Copy is not available in this browser.')))}><Copy />{t('Salin teks', 'Copy text')}</Button>
            {items.some((i) => i.done) && <Button variant="ghost" onClick={() => setStore((s) => ({ ...s, items: s.items.filter((i) => !i.done) }))}>{t('Bersihkan yang sudah dibeli', 'Clear bought items')}</Button>}
          </div>
          {msg && <p role="status" className="text-xs text-muted-foreground">{msg}</p>}
          <p className="text-xs text-muted-foreground">{t('Link daftar menyimpan seluruh isi daftar di alamatnya (setelah tanda #), tanpa server.', "The list link holds the whole list in its address (after the #), with no server.")}</p>
        </>
      )}
    </div>
  )
}
