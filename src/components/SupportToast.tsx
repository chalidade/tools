import { useEffect, useRef, useState } from 'react'
import { Check, Coffee, Share2, X } from 'lucide-react'
import { openSupport } from '@/components/SupportSheet'
import { useLang, useT } from '@/lib/i18n'
import { dropLastSaved, takeLastSaved } from '@/lib/download'
import { markAsked, recordUse, shouldAsk, type Usage } from '@/lib/support'
import { canShareFile, shareFile, shareTool } from '@/lib/share'
import { getRoute } from '@/lib/route'
import { findTool } from '@/tools/registry'

/** Long enough to read and reach for, short enough not to sit on the next step. */
const STAY = 9000

// After a file is saved, a small note: share it (the file itself where the
// device can, else a link to the tool). Now and then (src/lib/support.ts: only
// after toowl has helped a few times, at most once a session, less often each
// time it is waved off) a save or a copy brings a coffee card instead, which
// says how much toowl has done for this visitor and opens the support sheet.
export function SupportToast() {
  const t = useT()
  const lang = useLang()
  const [open, setOpen] = useState(false)
  const [coffee, setCoffee] = useState<Usage | null>(null)
  const [done, setDone] = useState<'copied' | 'shared' | null>(null)
  const hide = useRef(0)

  const close = () => {
    clearTimeout(hide.current)
    setOpen(false)
    dropLastSaved()
  }

  useEffect(() => {
    let show = 0
    let downloaded = false
    // downloadBlob fires tools:downloaded, then tools:saved; a copy fires only tools:saved.
    const onDownload = () => {
      downloaded = true
    }
    const onSave = () => {
      const wasDownload = downloaded
      downloaded = false
      const used = recordUse(findTool(getRoute().slug)?.slug)
      const ask = shouldAsk(used)
      // A copy only ever brings the coffee card; the share note is for files.
      if (!ask && !wasDownload) return
      if (ask) markAsked()
      setCoffee(ask ? used : null)
      setDone(null)
      clearTimeout(show)
      clearTimeout(hide.current)
      show = window.setTimeout(() => {
        setOpen(true)
        hide.current = window.setTimeout(close, ask ? STAY * 2 : STAY)
      }, 1200)
    }
    window.addEventListener('tools:downloaded', onDownload)
    window.addEventListener('tools:saved', onSave)
    return () => {
      window.removeEventListener('tools:downloaded', onDownload)
      window.removeEventListener('tools:saved', onSave)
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

  // Now and then, after toowl has just helped: one calm card with a clear way out.
  if (coffee) {
    const n = coffee.n
    const k = Math.max(coffee.tools.length, 1)
    return (
      <div role="status" className="rise-in fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-2xl border bg-popover p-4 shadow-xl sm:bottom-5">
        <div className="flex items-start gap-3">
          <p className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
              <Coffee className="size-4 shrink-0 text-brand-2" />
              {t(`Sudah ${n} kali toowl membantumu`, `toowl has helped you ${n} times`)}
            </span>
            <span className="mt-0.5 block text-[13px] text-muted-foreground text-pretty">
              {k > 1
                ? t(`Di ${k} tool, gratis dan tanpa iklan. Mau traktir kopi pembuatnya?`, `In ${k} tools, free and ad-free. Buy the maker a coffee?`)
                : t('Gratis dan tanpa iklan. Mau traktir kopi pembuatnya?', 'Free and ad-free. Buy the maker a coffee?')}
            </span>
          </p>
          <button type="button" aria-label={t('Tutup', 'Close')} onClick={close} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              close()
              openSupport()
            }}
            className="flex h-10 flex-1 items-center justify-center rounded-xl bg-gradient-brand text-sm font-semibold text-brand-ink transition-transform active:scale-[0.98]"
          >
            {t('Traktir kopi', 'Buy a coffee')}
          </button>
          <button type="button" onClick={close} className="flex h-10 flex-1 items-center justify-center rounded-xl border text-sm font-medium hover:bg-accent">
            {t('Nanti', 'Later')}
          </button>
        </div>
      </div>
    )
  }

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
