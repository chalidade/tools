import { useEffect, useState, useSyncExternalStore } from 'react'
import { Check, Crown, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { useLang, useT } from '@/lib/i18n'
import { buyPremium, FREE_PRO_SAVES, premiumProduct, restorePremium, store, usePremium, type Product } from '@/lib/premium'
import { TOOLS, toolText } from '@/tools/registry'

/*
 * The one place toowl Pro is sold: a sheet over the page, opened by
 * openPaywall() from ProGate (a Pro tool) or the header (anywhere in the app).
 * Always offers "Restore Purchases" (App Store guideline 3.1.1). Only exists
 * where store() sells; the website never shows it.
 */

let open = false
const listeners = new Set<() => void>()
const setOpen = (v: boolean) => {
  open = v
  listeners.forEach((f) => f())
}

export const openPaywall = () => setOpen(true)

const useOpen = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => open,
    () => false,
  )

export function PaywallHost() {
  const shown = useOpen()
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])
  if (!shown || store() === null) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="paywall-title">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-default bg-black/60" onClick={() => setOpen(false)} />
      <div className="rise-in relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
        <Paywall onClose={() => setOpen(false)} />
      </div>
    </div>
  )
}

type Busy = null | 'buy' | 'restore'

function Paywall({ onClose }: { onClose: () => void }) {
  const t = useT()
  const lang = useLang()
  const premium = usePremium()
  const [product, setProduct] = useState<Product | null | undefined>(undefined)
  const [busy, setBusy] = useState<Busy>(null)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const proTools = TOOLS.filter((x) => x.pro)

  useEffect(() => {
    let live = true
    premiumProduct()
      .then((p) => live && setProduct(p))
      .catch(() => live && setProduct(null))
    return () => {
      live = false
    }
  }, [])

  async function run(kind: Exclude<Busy, null>) {
    setBusy(kind)
    setError('')
    setNote('')
    try {
      if (kind === 'buy') {
        const status = await buyPremium()
        if (status === 'pending') setNote(t('Pembelian menunggu persetujuan. Pro terbuka begitu disetujui.', 'The purchase is waiting for approval. Pro unlocks as soon as it is approved.'))
      } else if (!(await restorePremium())) {
        setNote(t('Tidak ada pembelian toowl Pro di Apple ID ini.', 'No toowl Pro purchase was found for this Apple ID.'))
      }
    } catch (e) {
      setError(
        t('App Store tidak bisa dihubungi. Coba lagi sebentar lagi.', 'Could not reach the App Store. Please try again in a moment.') +
          (e instanceof Error && e.message ? ` (${e.message})` : ''),
      )
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 id="paywall-title" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Crown className="size-5 text-brand-2" /> toowl Pro
        </h2>
        <button type="button" onClick={onClose} aria-label={t('Tutup', 'Close')} className="-m-1 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-accent">
          <X className="size-5" />
        </button>
      </div>

      {premium ? (
        <div className="mt-4 rounded-2xl border bg-card p-4">
          <p className="font-medium">{t('toowl Pro aktif', 'toowl Pro is active')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t('Semua tool Pro terbuka tanpa batas. Terima kasih sudah mendukung!', 'Every Pro tool, no limits. Thanks for your support!')}</p>
          <Button className="mt-4 w-full" onClick={onClose}>
            {t('Lanjut', 'Continue')}
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            {t(
              `Tool AI, foto RAW, dan CAD tanpa batas. Tanpa Pro, tool di bawah hanya bisa dipakai ${FREE_PRO_SAVES}x simpan per hari. Semua tool lain tetap gratis.`,
              `AI, RAW photo and CAD tools without limits. Without Pro, the tools below give ${FREE_PRO_SAVES === 1 ? 'one free save' : `${FREE_PRO_SAVES} free saves`} a day. Every other tool stays free.`,
            )}
          </p>
          <ul className="mt-4 space-y-2 rounded-2xl border bg-card p-4 text-sm">
            {proTools.map((x) => (
              <li key={x.slug} className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-brand-2" /> {toolText(x, lang).title}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <Check className="size-4 shrink-0 text-brand-2" /> {t('File tetap diproses di iPhone/iPad-mu', 'Files still stay on your iPhone or iPad')}
            </li>
          </ul>

          <Button className="mt-5 h-12 w-full rounded-xl bg-brand-fill text-base font-semibold text-brand-ink hover:bg-brand-fill/90" disabled={!!busy || product === null} onClick={() => void run('buy')}>
            {busy === 'buy' && <Loader2 className="animate-spin" />}
            {product === undefined
              ? t('Memuat harga…', 'Loading price…')
              : product === null
                ? t('Belum tersedia', 'Not available yet')
                : t(`Beli Pro · ${product.price}`, `Get Pro · ${product.price}`)}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">{t('Sekali bayar, punyamu selamanya. Bukan langganan.', 'Pay once, yours forever. Not a subscription.')}</p>
        </>
      )}

      {note && <p className="mt-4 text-center text-sm text-muted-foreground">{note}</p>}
      {error && (
        <div className="mt-4">
          <ErrorNote message={error} />
        </div>
      )}

      {!premium && (
        <button
          type="button"
          disabled={!!busy}
          onClick={() => void run('restore')}
          className="mx-auto mt-4 flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-brand-2 disabled:opacity-50"
        >
          {busy === 'restore' && <Loader2 className="size-4 animate-spin" />}
          {t('Pulihkan Pembelian', 'Restore Purchases')}
        </button>
      )}
    </div>
  )
}
