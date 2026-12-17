import { useEffect, useState, useSyncExternalStore } from 'react'
import { Check, Download, ExternalLink, Heart, Share2, X } from 'lucide-react'
import { useLang, useT } from '@/lib/i18n'
import { shareTool } from '@/lib/share'
import { canAskSupport, markGave, QRIS_IMAGE, TRAKTEER_URL, usage } from '@/lib/support'

/*
 * "Support toowl": a sheet over the page, opened by openSupport() from the
 * coffee card, the footer or the phone menu. QRIS first (any Indonesian bank
 * or e-wallet app, no account), Trakteer beside it, and a free way to help
 * (share) for whoever can't give today. Plain links and a static image: no
 * payment script, so nothing tracks the visitor. Never in the store apps.
 */

let open = false
const listeners = new Set<() => void>()
const setOpen = (v: boolean) => {
  open = v
  listeners.forEach((f) => f())
}

export const openSupport = () => setOpen(true)

const useOpen = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => open,
    () => false,
  )

export function SupportSheetHost() {
  const shown = useOpen()
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])
  if (!shown || !canAskSupport()) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="support-title">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-default bg-black/60" onClick={() => setOpen(false)} />
      <div className="rise-in relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
        <SupportSheet onClose={() => setOpen(false)} />
      </div>
    </div>
  )
}

function SupportSheet({ onClose }: { onClose: () => void }) {
  const t = useT()
  const lang = useLang()
  const [thanked, setThanked] = useState(false)
  const [shared, setShared] = useState(false)
  const { n, tools } = usage()
  const qris = QRIS_IMAGE ? `${import.meta.env.BASE_URL}${QRIS_IMAGE}` : ''

  async function share() {
    const r = await shareTool(undefined, lang)
    if (r === 'shared' || r === 'copied') setShared(true)
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 id="support-title" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Heart className="size-5 text-brand-2" /> {t('Dukung toowl', 'Support toowl')}
        </h2>
        <button type="button" onClick={onClose} aria-label={t('Tutup', 'Close')} className="-m-1 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-accent">
          <X className="size-5" />
        </button>
      </div>

      {thanked ? (
        <div className="mt-4 rounded-2xl border bg-card p-4">
          <p className="font-medium">{t('Terima kasih banyak! 🙏', 'Thank you so much! 🙏')}</p>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            {t(
              'Dukunganmu yang bikin toowl tetap gratis dan tanpa iklan. Kami tidak akan menanyakan lagi untuk beberapa bulan.',
              'Your support keeps toowl free and ad-free. We won’t ask again for a few months.',
            )}
          </p>
          <button type="button" onClick={onClose} className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-gradient-brand text-sm font-semibold text-brand-ink">
            {t('Lanjut', 'Continue')}
          </button>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            {n >= 3
              ? t(
                  `Kamu sudah memakai hasil toowl ${n} kali di ${Math.max(tools.length, 1)} tool. `,
                  `You've used toowl's results ${n} times in ${Math.max(tools.length, 1)} ${tools.length === 1 ? 'tool' : 'tools'}. `,
                )
              : ''}
            {t(
              'toowl dibuat dan dirawat satu orang: gratis, tanpa iklan, tanpa akun, dan filemu tidak pernah di-upload. Traktiran sekecil apa pun membantu menjaganya tetap begitu.',
              'toowl is made and kept up by one person: free, no ads, no account, and your files are never uploaded. Any tip, however small, helps keep it that way.',
            )}
          </p>

          {qris && (
            <div className="mt-4 rounded-2xl border bg-card p-4 text-center">
              <p className="text-sm font-semibold">{t('Scan QRIS, nominal bebas', 'Scan QRIS, any amount')}</p>
              <img src={qris} alt="QRIS toowl" width={240} height={240} className="mx-auto mt-3 aspect-square w-56 rounded-xl bg-white object-contain p-2" />
              <p className="mt-3 text-xs text-muted-foreground text-pretty">
                {t(
                  'Pakai aplikasi m-banking atau e-wallet apa pun: GoPay, OVO, DANA, ShopeePay, dan lainnya.',
                  'For Indonesian bank and e-wallet apps (GoPay, OVO, DANA, ShopeePay and more).',
                )}
              </p>
              <a href={qris} download="qris-toowl.png" className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium hover:bg-accent">
                <Download className="size-4" />
                {t('Simpan gambar QRIS', 'Save the QRIS image')}
              </a>
            </div>
          )}

          <a
            href={TRAKTEER_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand text-base font-semibold text-brand-ink transition-transform active:scale-[0.98]"
          >
            {qris ? t('Atau traktir lewat Trakteer', 'Or tip on Trakteer') : t('Traktir lewat Trakteer', 'Tip on Trakteer')}
            <ExternalLink className="size-4" />
          </a>

          <button
            type="button"
            onClick={() => {
              markGave()
              setThanked(true)
            }}
            className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-medium hover:bg-accent"
          >
            <Check className="size-4" />
            {t('Sudah, aku sudah traktir', 'Done, I sent a tip')}
          </button>

          <div className="mt-5 rounded-2xl bg-muted/60 p-4">
            <p className="text-sm font-medium">{t('Belum bisa traktir? Tidak apa-apa.', 'Can’t tip right now? That’s fine.')}</p>
            <p className="mt-0.5 text-xs text-muted-foreground text-pretty">
              {t('Membagikan toowl ke teman atau grup juga sangat membantu.', 'Sharing toowl with a friend or a group helps a lot too.')}
            </p>
            <button type="button" onClick={() => void share()} className="mt-3 flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-accent">
              {shared ? <Check className="size-4" /> : <Share2 className="size-4" />}
              {shared ? t('Terima kasih!', 'Thank you!') : t('Bagikan toowl', 'Share toowl')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
