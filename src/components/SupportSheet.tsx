import { useEffect, useState, useSyncExternalStore } from 'react'
import { Check, ExternalLink, Heart, Loader2, Share2, ShieldCheck, X } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { locale, useLang, useT } from '@/lib/i18n'
import { shareTool } from '@/lib/share'
import { cn } from '@/lib/utils'
import {
  canAskSupport,
  DONATE_AMOUNTS,
  DONATE_API,
  DONATE_MAX,
  DONATE_MIN,
  donationStatus,
  markGave,
  startDonation,
  takeDonationReturn,
  TRAKTEER_URL,
  usage,
} from '@/lib/support'

/*
 * "Support toowl": a sheet over the page, opened by openSupport() from the
 * coffee card, the footer or the phone menu. First a donation of any amount
 * through BorderPay (QRIS, e-wallets, virtual accounts; the payment page is
 * BorderPay's own, reached through the covatom-pay Worker), Trakteer beside
 * it, and a free way to help (share) for whoever can't give today. No payment
 * script runs on this site. Never in the store apps.
 *
 * Coming back from BorderPay (`?bp=<reference>`), the sheet opens by itself,
 * asks the Worker whether the payment went through and thanks the donor.
 */

type Mode = 'ask' | 'checking' | 'thanked' | 'pending' | 'failed'

let mode: Mode | null = null
const listeners = new Set<() => void>()
const setMode = (v: Mode | null) => {
  mode = v
  listeners.forEach((f) => f())
}

export const openSupport = () => setMode('ask')

const useMode = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => mode,
    () => null,
  )

/** After a return from BorderPay: ask a few times, since the webhook can lag the redirect. */
async function confirmDonation(ref: string) {
  setMode('checking')
  for (let i = 0; i < 6; i++) {
    const s = await donationStatus(ref)
    if (s === 'paid') {
      markGave()
      return setMode('thanked')
    }
    if (s === 'expired' || s === 'failed') return setMode('failed')
    await new Promise((r) => setTimeout(r, 2500))
  }
  setMode('pending')
}

export function SupportSheetHost() {
  const shown = useMode()
  useEffect(() => {
    if (!canAskSupport()) return
    const ref = takeDonationReturn()
    if (ref) void confirmDonation(ref)
  }, [])
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMode(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])
  if (!shown || !canAskSupport()) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="support-title">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-default bg-black/60" onClick={() => setMode(null)} />
      <div className="rise-in relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
        <SupportSheet mode={shown} onClose={() => setMode(null)} />
      </div>
    </div>
  )
}

const rupiah = (n: number) => `Rp${n.toLocaleString(locale())}`

function SupportSheet({ mode, onClose }: { mode: Mode; onClose: () => void }) {
  const t = useT()
  const lang = useLang()
  const [shared, setShared] = useState(false)
  const [amount, setAmount] = useState(DONATE_AMOUNTS[1] ?? DONATE_MIN)
  const [custom, setCustom] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { n, tools } = usage()

  const chosen = custom ? Number(custom.replace(/\D/g, '')) : amount
  const valid = Number.isSafeInteger(chosen) && chosen >= DONATE_MIN && chosen <= DONATE_MAX

  async function share() {
    const r = await shareTool(undefined, lang)
    if (r === 'shared' || r === 'copied') setShared(true)
  }

  async function pay() {
    if (!valid) return
    setBusy(true)
    setError('')
    try {
      await startDonation(chosen)
      // The browser is on its way to BorderPay; keep the spinner until it leaves.
    } catch {
      setBusy(false)
      setError(t('Pembayaran belum bisa dibuka. Coba lagi sebentar, atau pakai Trakteer di bawah.', 'The payment page could not be opened. Try again in a moment, or use Trakteer below.'))
    }
  }

  const title = (
    <div className="flex items-start justify-between gap-3">
      <h2 id="support-title" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
        <Heart className="size-5 text-brand-2" /> {t('Dukung toowl', 'Support toowl')}
      </h2>
      <button type="button" onClick={onClose} aria-label={t('Tutup', 'Close')} className="-m-1 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-accent">
        <X className="size-5" />
      </button>
    </div>
  )

  const done = (head: string, body: string) => (
    <div>
      {title}
      <div className="mt-4 rounded-2xl border bg-card p-4">
        <p className="font-medium">{head}</p>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">{body}</p>
        <button type="button" onClick={onClose} className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-gradient-brand text-sm font-semibold text-brand-ink">
          {t('Lanjut', 'Continue')}
        </button>
      </div>
    </div>
  )

  if (mode === 'checking')
    return (
      <div>
        {title}
        <p className="mt-6 flex items-center justify-center gap-2 pb-4 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> {t('Memeriksa pembayaranmu…', 'Checking your payment…')}
        </p>
      </div>
    )
  if (mode === 'thanked')
    return done(
      t('Terima kasih banyak! 🙏', 'Thank you so much! 🙏'),
      t(
        'Dukunganmu yang bikin toowl tetap gratis dan tanpa iklan. Kami tidak akan menanyakan lagi untuk beberapa bulan.',
        'Your support keeps toowl free and ad-free. We won’t ask again for a few months.',
      ),
    )
  if (mode === 'pending')
    return done(
      t('Pembayaran belum terkonfirmasi', 'Payment not confirmed yet'),
      t(
        'Kalau kamu sudah membayar, biasanya masuk dalam beberapa menit. Terima kasih sudah mendukung toowl!',
        'If you’ve paid, it usually comes through within a few minutes. Thank you for supporting toowl!',
      ),
    )
  if (mode === 'failed')
    return done(
      t('Pembayaran tidak selesai', 'The payment didn’t go through'),
      t('Tidak ada uang yang terpotong. Kamu bisa mencoba lagi kapan saja dari menu "Traktir kopi".', 'Nothing was charged. You can try again any time from "Buy me a coffee".'),
    )

  return (
    <div>
      {title}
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

      {DONATE_API && (
        <div className="mt-4 rounded-2xl border bg-card p-4">
          <p className="text-sm font-semibold">{t('Pilih nominal', 'Pick an amount')}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DONATE_AMOUNTS.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={!custom && amount === a}
                onClick={() => {
                  setAmount(a)
                  setCustom('')
                }}
                className={cn(
                  'h-11 rounded-xl border text-sm font-semibold tabular-nums transition-colors',
                  !custom && amount === a ? 'border-brand-2 bg-brand-fill text-brand-ink' : 'hover:bg-accent',
                )}
              >
                {rupiah(a)}
              </button>
            ))}
          </div>
          <label className="mt-2 flex h-11 items-center gap-2 rounded-xl border bg-background px-3 text-sm focus-within:border-brand-2/60">
            <span className="text-muted-foreground">Rp</span>
            <input
              inputMode="numeric"
              placeholder={t('Nominal lain', 'Other amount')}
              value={custom ? Number(custom).toLocaleString(locale()) : ''}
              onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 9))}
              className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
            />
          </label>
          {custom && !valid && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              {t(`Antara ${rupiah(DONATE_MIN)} dan ${rupiah(DONATE_MAX)}.`, `Between ${rupiah(DONATE_MIN)} and ${rupiah(DONATE_MAX)}.`)}
            </p>
          )}
          <button
            type="button"
            disabled={!valid || busy}
            onClick={() => void pay()}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand text-base font-semibold text-brand-ink transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {valid ? t(`Traktir ${rupiah(chosen)}`, `Give ${rupiah(chosen)}`) : t('Traktir', 'Give')}
          </button>
          <p className="mt-2 flex items-start justify-center gap-1.5 text-center text-xs text-muted-foreground text-pretty">
            <ShieldCheck className="mt-px size-3.5 shrink-0 text-brand-2" />
            <span>
              {t(
                'Kamu akan dibawa ke halaman pembayaran BorderPay (QRIS resmi, e-wallet, atau virtual account), lalu kembali ke sini. toowl tidak pernah melihat data rekening atau kartumu.',
                'You’ll go to BorderPay’s payment page (official QRIS, e-wallets or bank transfer), then come back here. toowl never sees your bank or card details.',
              )}
            </span>
          </p>
          {error && (
            <div className="mt-3">
              <ErrorNote message={error} />
            </div>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
        <a href={TRAKTEER_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-brand-2">
          {t('Atau lewat Trakteer', 'Or on Trakteer')}
          <ExternalLink className="size-3.5" />
        </a>
        <button
          type="button"
          onClick={() => {
            markGave()
            setMode('thanked')
          }}
          className="text-muted-foreground underline-offset-4 hover:underline"
        >
          {t('Aku sudah traktir', 'I already gave')}
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-muted/60 p-4">
        <p className="text-sm font-medium">{t('Belum bisa traktir? Tidak apa-apa.', 'Can’t give right now? That’s fine.')}</p>
        <p className="mt-0.5 text-xs text-muted-foreground text-pretty">
          {t('Membagikan toowl ke teman atau grup juga sangat membantu.', 'Sharing toowl with a friend or a group helps a lot too.')}
        </p>
        <button type="button" onClick={() => void share()} className="mt-3 flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-accent">
          {shared ? <Check className="size-4" /> : <Share2 className="size-4" />}
          {shared ? t('Terima kasih!', 'Thank you!') : t('Bagikan toowl', 'Share toowl')}
        </button>
      </div>
    </div>
  )
}
