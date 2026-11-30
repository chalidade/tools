import { useEffect, useState } from 'react'
import { AppWindow, Download, LayoutGrid, Share, SquarePlus, X } from 'lucide-react'
import { canPrompt, clearInstallHint, install, isIos, isStandalone, offerToolApp, resetInstallTarget, useInstall, useInstallHint, type InstallTarget } from '@/lib/install'
import { useLang, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { toolText, type Tool } from '@/tools/registry'
import { cn } from '@/lib/utils'

/** The tool as an app of its own: its page, name and icon. */
function useTarget(tool?: Tool): InstallTarget | null {
  const lang = useLang()
  if (!tool) return null
  return { slug: tool.slug, page: pageUrl(tool.slug, lang), title: toolText(tool, lang).title }
}

/** Can anything be installed from this page? On a tool page the tool's own app can be, even with toowl already installed. */
export function useInstallOffer(tool?: Tool) {
  const mode = useInstall()
  if (mode) return true
  return !!tool && !isStandalone() && (canPrompt() || isIos())
}

/**
 * The two choices: the whole of toowl, or only the tool on this page. Used as
 * rows of the phone's "⋯" menu and of the header button's menu.
 */
export function InstallRows({ tool, row, onPick }: { tool?: Tool; row: string; onPick?: () => void }) {
  const t = useT()
  const target = useTarget(tool)
  const pick = (what: InstallTarget | null) => {
    onPick?.()
    void install(what)
  }
  return (
    <>
      {target && (
        <button type="button" onClick={() => pick(target)} className={row}>
          <AppWindow className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">{t(`Pasang ${target.title} saja`, `Install only ${target.title}`)}</span>
        </button>
      )}
      <button type="button" onClick={() => pick(null)} className={row}>
        <LayoutGrid className="size-4 shrink-0 text-muted-foreground" />
        {t('Pasang toowl (semua tool)', 'Install toowl (all tools)')}
      </button>
    </>
  )
}

/** What happens next, after a choice that the browser's own dialog did not finish. */
export function InstallHintCard({ tool }: { tool?: Tool }) {
  const t = useT()
  const hint = useInstallHint()
  const target = useTarget(tool)
  const slug = tool?.slug

  // Back from the ?app=1 reload: the tool's app is one tap away. Leaving the tool: offer the site again.
  useEffect(() => {
    if (target) offerToolApp(target)
    return () => resetInstallTarget()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  if (!hint) return null
  return (
    <div className="rise-in fixed inset-x-3 top-16 z-50 mx-auto max-w-sm rounded-2xl border bg-popover p-4 text-sm shadow-xl">
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium">{t(`Pasang ${hint.title}`, `Install ${hint.title}`)}</p>
        <button type="button" aria-label={t('Tutup', 'Close')} onClick={clearInstallHint} className="text-muted-foreground hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
      {hint.kind === 'ios' && (
        <ol className="mt-3 space-y-2 text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="font-mono text-xs">1.</span> {t('Buka halaman ini di Safari.', 'Open this page in Safari.')}
          </li>
          <li className="flex items-center gap-2">
            <span className="font-mono text-xs">2.</span> {t('Ketuk', 'Tap')} <Share className="size-4 text-foreground" /> {t('(Bagikan).', '(Share).')}
          </li>
          <li className="flex items-center gap-2">
            <span className="font-mono text-xs">3.</span> {t('Pilih', 'Choose')} <SquarePlus className="size-4 text-foreground" />{' '}
            {t('Tambahkan ke Layar Utama.', 'Add to Home Screen.')}
          </li>
        </ol>
      )}
      {hint.kind === 'ready' && (
        <button
          type="button"
          onClick={() => {
            clearInstallHint()
            void install(hint.title === 'toowl' ? null : target)
          }}
          className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand text-sm font-medium text-brand-ink"
        >
          <Download className="size-4" /> {t('Pasang sekarang', 'Install now')}
        </button>
      )}
      {hint.kind === 'manual' && (
        <p className="mt-2 text-muted-foreground">
          {t(
            'Buka menu browser (⋮ atau ikon pasang di bilah alamat), lalu pilih “Pasang aplikasi” atau “Tambahkan ke layar utama”.',
            'Open the browser menu (⋮ or the install icon in the address bar), then choose “Install app” or “Add to Home screen”.',
          )}
        </p>
      )}
    </div>
  )
}

/** "Install app" in the header: toowl as a whole, or — on a tool page — only that tool. */
export function InstallButton({ tool }: { tool?: Tool }) {
  const t = useT()
  const offer = useInstallOffer(tool)
  const [menu, setMenu] = useState(false)
  if (!offer) return null

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={tool ? menu : undefined}
        onClick={() => (tool ? setMenu((m) => !m) : void install(null))}
        className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Download className="size-4" />
        <span className="hidden sm:inline">{t('Pasang aplikasi', 'Install app')}</span>
        <span className="sr-only min-[420px]:not-sr-only sm:hidden">{t('Pasang', 'Install')}</span>
      </button>
      {menu && (
        <>
          <button type="button" aria-label={t('Tutup menu', 'Close menu')} className="fixed inset-0 z-40 cursor-default" onClick={() => setMenu(false)} />
          <div className="rise-in absolute top-11 right-0 z-50 w-72 rounded-2xl border bg-popover p-1.5 text-sm shadow-xl">
            <InstallRows tool={tool} onPick={() => setMenu(false)} row={cn('flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-accent active:bg-accent')} />
          </div>
        </>
      )}
    </div>
  )
}
