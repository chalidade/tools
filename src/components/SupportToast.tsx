import { useEffect, useRef, useState } from 'react'
import { Check, Coffee, Share2, X } from 'lucide-react'
import { useLang, useT } from '@/lib/i18n'
import { isNativeApp } from '@/lib/native'
import { dropLastSaved, takeLastSaved } from '@/lib/download'
import { canShareFile, shareFile, shareTool } from '@/lib/share'
import { getRoute } from '@/lib/route'
import { findTool } from '@/tools/registry'

export const SUPPORT_URL = 'https://trakteer.id/chalidade/tip'
const SEEN = 'tools:support-seen'
/** Long enough to read and reach for, short enough not to sit on the next step. */
const STAY = 9000

// After a file is saved, a small note: share it (the file itself where the
// device can, else a link to the tool). Once per session that note is instead
// a coffee card — the moment the site has just been useful — with Later beside it. Plain links only: no
// Trakteer script, so nothing tracks the visitor.
export function SupportToast() {
  const t = useT()
  const lang = useLang()
  const [open, setOpen] = useState(false)
  const [coffee, setCoffee] = useState(false)
  const [done, setDone] = useState<'copied' | 'shared' | null>(null)
  const hide = useRef(0)

  const close = () => {
    clearTimeout(hide.current)
    setOpen(false)
    dropLastSaved()
  }

  useEffect(() => {
    let show = 0
    const onSave = () => {
      let first = false
      try {
        first = !sessionStorage.getItem(SEEN)
        sessionStorage.setItem(SEEN, '1')
      } catch {
        // Storage blocked: skip the coffee line rather than repeat it on every save.
      }
      // The iOS app may not point to outside payments (App Store guideline 3.1.1).
      setCoffee(first && !isNativeApp())
      setDone(null)
      clearTimeout(show)
      clearTimeout(hide.current)
      show = window.setTimeout(() => {
        setOpen(true)
        hide.current = window.setTimeout(close, first ? STAY * 2 : STAY)
      }, 1200)
    }
    window.addEventListener('tools:downloaded', onSave)
    return () => {
      window.removeEventListener('tools:downloaded', onSave)
      clearTimeout(show)
      clearTimeout(hide.current)
    }
  }, [])

  if (!open) return null

  const tool = findTool(getRoute().slug)
  const saved = takeLastSaved()
  const withFile = !!saved && canShareFile(saved.blob, saved.name)

  async function share() {
    clearTimeout(hide.current)
    const result = withFile && saved ? await shareFile(saved.blob, saved.name, tool, lang) : await shareTool(tool, lang)
    if (result === 'shared' || result === 'copied') {
      setDone(result)
      hide.current = window.setTimeout(close, 2500)
    } else {
      hide.current = window.setTimeout(close, STAY)
    }
  }

  // Once a session, after a save: one calm card that only asks for a coffee, with a clear way out.
  if (coffee)
    return (
      <div role="status" className="rise-in fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-2xl border bg-popover p-4 shadow-xl sm:bottom-5">
        <div className="flex items-start gap-3">
          <p className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
              <Coffee className="size-4 text-brand-2" />
              {t('Terbantu? Traktir kopi', 'Helpful? Buy me a coffee')}
            </span>
            <span className="mt-0.5 block text-[13px] text-muted-foreground">{t('toowl gratis dan tanpa iklan.', 'toowl is free and has no ads.')}</span>
          </p>
          <button type="button" aria-label={t('Tutup', 'Close')} onClick={close} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noreferrer"
            onClick={close}
            className="flex h-10 flex-1 items-center justify-center rounded-xl bg-gradient-brand text-sm font-semibold text-brand-ink transition-transform active:scale-[0.98]"
          >
            {t('Traktir', 'Buy a coffee')}
          </a>
          <button type="button" onClick={close} className="flex h-10 flex-1 items-center justify-center rounded-xl border text-sm font-medium hover:bg-accent">
            {t('Nanti', 'Later')}
          </button>
        </div>
      </div>
    )

  return (
    <div role="status" className="rise-in fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border bg-popover p-3 pl-4 shadow-xl sm:bottom-5 sm:flex-nowrap">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-brand text-brand-ink">
        <Check className="size-4" />
      </span>
      <p className="min-w-0 flex-1 text-sm">
        <span className="font-medium">{done === 'copied' ? t('Link disalin.', 'Link copied.') : t('File tersimpan.', 'File saved.')}</span>{' '}
        <span className="text-muted-foreground">
          {withFile ? t('Kirim langsung ke teman?', 'Send it to someone?') : t('Bagikan tool ini ke teman.', 'Share this tool with a friend.')}
        </span>
      </p>
      <button
        type="button"
        aria-label={t('Tutup', 'Close')}
        onClick={close}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground sm:order-last"
      >
        <X className="size-4" />
      </button>
      {/* A phone gives the buttons their own row, so the sentence keeps its width. */}
      <div className="flex gap-2 max-sm:order-last max-sm:basis-full max-sm:justify-end">
        <button
          type="button"
          onClick={() => void share()}
          aria-label={withFile ? t('Bagikan file', 'Share the file') : t('Bagikan tool ini', 'Share this tool')}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          <Share2 className="size-3.5" />
          {t('Bagikan', 'Share')}
        </button>
      </div>
    </div>
  )
}
