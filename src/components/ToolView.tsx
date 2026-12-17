import { Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Loader2, Share2, ShieldCheck } from 'lucide-react'
import { InstallCard, INSTALL_CARD_ID } from '@/components/InstallCard'
import { ToolAbout } from '@/components/ToolAbout'
import { ToolExtras } from '@/components/ToolExtras'
import { MakerCard } from '@/components/MakerCard'
import { ToolBoundary } from '@/components/tool/ToolBoundary'
import { ProGate } from '@/components/tool/ProGate'
import { categoryText, toolText, type Tool } from '@/tools/registry'
import { useLang, useT } from '@/lib/i18n'
import { isNativeApp } from '@/lib/native'
import { isPlayApp } from '@/lib/platform'
import { pageUrl, routeQuery } from '@/lib/route'
import { applyAccent, checkLicense, licenseEnabled, parseAccent, productsFor } from '@/lib/license'
import { rememberTool } from '@/lib/recent'
import { showingTool, warmTool } from '@/lib/warm'
import { cn } from '@/lib/utils'
import { absoluteUrl, applyHead, toolMeta } from '@/lib/seo'
import { shareTool } from '@/lib/share'
import { apifyActorUrl } from '@/lib/apify'
import type { ToolMode } from '@/lib/tool-mode'

function NoUploadBadge({ className }: { className?: string }) {
  const t = useT()
  return (
    <p className={cn('inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground', className)}>
      <ShieldCheck className="size-3.5 text-brand-2" />
      {t('File tidak di-upload', 'Nothing is uploaded')}
    </p>
  )
}

/** Laptop: pass the tool on (share sheet where the browser has one, else its link is copied). */
function ShareButton({ tool }: { tool: Tool }) {
  const t = useT()
  const lang = useLang()
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        if ((await shareTool(tool, lang)) !== 'copied') return
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      }}
      className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
    >
      {copied ? <Check className="size-3.5 text-brand-2" /> : <Share2 className="size-3.5" />}
      {copied ? t('Link disalin', 'Link copied') : t('Bagikan', 'Share')}
    </button>
  )
}

/**
 * An embed with a valid license key (?key=…) drops the credit line and may use
 * its own accent color (?accent=7c3aed). 'checking' hides the credit while the
 * store answers, so a licensed embed never flashes it.
 */
function useEmbedLicense(embed: boolean, tool: Tool) {
  const [key] = useState(() => (embed && licenseEnabled() ? (routeQuery().get('key') ?? '') : ''))
  const [state, setState] = useState<'none' | 'checking' | 'valid'>(key ? 'checking' : 'none')
  useEffect(() => {
    if (!key) return
    let live = true
    checkLicense(key, tool).then((r) => {
      if (!live) return
      setState(r.valid ? 'valid' : 'none')
      const accent = parseAccent(routeQuery().get('accent'))
      if (r.valid && accent) applyAccent(accent)
    })
    return () => {
      live = false
    }
  }, [key, tool])
  return state
}

type Mode = ToolMode

/** Phone, "Put on a site" tab: this tool on someone else's website, with the embed code right here. */
function EmbedPanel({ tool }: { tool: Tool }) {
  const t = useT()
  const lang = useLang()
  const title = toolText(tool, lang).title
  // The cheapest license that covers this tool, as the "from" price.
  const from = licenseEnabled() ? productsFor(tool)[0]?.price : undefined
  return (
    <div className="rise-in lg:hidden">
      <h2 className="text-lg font-semibold tracking-tight">{t(`Pasang ${title} di website-mu`, `Put ${title} on your website`)}</h2>
      <p className="mt-1 text-[14px] text-muted-foreground text-pretty">
        {t(
          'Pengunjungmu bisa pakai tool ini tanpa keluar dari situsmu. Gratis dengan kredit kecil “toowl”.',
          'Your visitors use this tool without leaving your site. Free with a small “toowl” credit.',
        )}{' '}
        {from &&
          t(`Lisensi mulai ${from} untuk tanpa kredit dan warnamu sendiri.`, `Licenses from ${from} remove the credit and use your colors.`)}
      </p>
      <InstallCard tool={tool} open anchor={false} />
      <a href={pageUrl('embed', lang)} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-2">
        {t('Lihat contoh & semua harga', 'See an example & all prices')}
        <ChevronRight className="size-4" />
      </a>
    </div>
  )
}

/** Phone, "API" tab: the same tool for thousands of files, as a paid Actor on Apify. */
function ApiPanel({ tool, url }: { tool: Tool; url: string }) {
  const t = useT()
  const lang = useLang()
  const title = toolText(tool, lang).title
  return (
    <div className="rise-in lg:hidden">
      <h2 className="text-lg font-semibold tracking-tight">{t(`${title} untuk ribuan file`, `${title} for thousands of files`)}</h2>
      <p className="mt-1 text-[14px] text-muted-foreground text-pretty">
        {t(
          'Kirim daftar URL file, ambil link hasilnya. Jalan di Apify, cocok untuk aplikasi dan otomasi.',
          'Send a list of file URLs, get links to the results. Runs on Apify, made for apps and automation.',
        )}
      </p>
      <a
        href={url}
        target="_blank"
        rel="sponsored noopener"
        className="mt-4 flex h-12 items-center justify-center gap-2 rounded-[0.875rem] bg-gradient-brand font-semibold text-brand-ink active:scale-[0.98]"
      >
        <ArrowUpRight className="size-[18px]" />
        {t('Buka di Apify', 'Open on Apify')}
      </a>
      <ul className="mt-4 space-y-1.5 text-[14px] text-muted-foreground">
        <li>· {t('Akun Apify gratis, dapat kredit tiap bulan', 'Free Apify account with monthly credit')}</li>
        <li>· {t('Bayar sesuai pemakaian', 'Pay for what you use')}</li>
        <li>· {t('File diproses di server Apify, bukan di HP-mu', 'Files are processed on Apify’s servers, not on your phone')}</li>
      </ul>
      <a href={pageUrl('api', lang)} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-2">
        {t('Lihat semua API toowl', 'See all toowl APIs')}
        <ChevronRight className="size-4" />
      </a>
    </div>
  )
}

export function ToolView({ tool, embed = false }: { tool: Tool; embed?: boolean }) {
  const Component = tool.component
  const t = useT()
  const lang = useLang()
  const text = toolText(tool, lang)
  const license = useEmbedLicense(embed, tool)
  const aboutRef = useRef<HTMLDetailsElement>(null)
  const [mode, setMode] = useState<Mode>('use')
  // Another tool opens on its own "Use" tab.
  const [shown, setShown] = useState(tool.slug)
  if (shown !== tool.slug) {
    setShown(tool.slug)
    setMode('use')
  }
  useEffect(() => {
    const onMode = (e: Event) => {
      const m = (e as CustomEvent<Mode>).detail
      setMode(m)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('tools:mode', onMode)
    return () => window.removeEventListener('tools:mode', onMode)
  }, [])

  useEffect(() => {
    if (embed) {
      const previous = document.title
      document.title = `${text.title} — toowl`
      return () => {
        document.title = previous
      }
    }
    applyHead(toolMeta(tool, lang))
  }, [embed, tool, lang, text.title])

  // The home page offers the tools opened last (kept in this browser only).
  useEffect(() => {
    if (!embed) rememberTool(tool.slug)
  }, [embed, tool.slug])
  // While the page is read, fetch the light part of the engine (not on someone else's
  // site, and not in the apps, which carry every file already).
  useEffect(() => {
    const engine = tool.variantOf ?? tool.slug
    showingTool(engine)
    if (!embed && !isNativeApp()) void warmTool(engine)
  }, [embed, tool.slug, tool.variantOf])

  const loading = (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" /> {t('Memuat tool…', 'Loading tool…')}
    </div>
  )

  // Inside someone else's iframe: just the tool, and a small credit.
  if (embed)
    return (
      <div className="bg-background p-3 sm:p-4">
        <ToolBoundary key={tool.slug}>
          <Suspense fallback={loading}>
            <Component key={tool.slug} />
          </Suspense>
        </ToolBoundary>
        {license === 'none' && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            <a href={absoluteUrl(tool.slug, lang)} target="_blank" rel="noreferrer" className="hover:text-foreground">
              {text.title} · toowl — {t('berjalan di browsermu, tanpa upload', 'runs in your browser, no upload')} ↗
            </a>
          </p>
        )}
      </div>
    )

  // Embed code and the paid API are for site owners on the web, not the store apps.
  const sells = !isNativeApp() && !isPlayApp()
  const api = sells ? apifyActorUrl(tool.slug) : null
  const openInstall = () => {
    if (aboutRef.current) aboutRef.current.open = true
    requestAnimationFrame(() => {
      const card = document.getElementById(INSTALL_CARD_ID) as HTMLDetailsElement | null
      if (!card) return
      card.open = true
      card.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const about = <p className="text-[15px] leading-snug text-muted-foreground text-pretty lg:mt-1.5 lg:text-base">{text.description}</p>

  return (
    <section key={tool.slug} className="page-in mx-auto max-w-5xl px-4 pt-3 pb-10 sm:px-6 lg:pt-8 lg:pb-14">
      {/* Laptop: where you are, then the tool's name. A phone has both in its app bar (Header). */}
      <div className="hidden lg:block">
        <nav aria-label={t('Lokasi halaman', 'Breadcrumb')} className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
          <a href={pageUrl('all', lang)} className="rounded transition-colors hover:text-foreground">
            {t('Semua tools', 'All tools')}
          </a>
          <ChevronRight className="size-3.5 opacity-60" />
          <a href={pageUrl('all', lang, `c=${tool.category}`)} className="truncate rounded transition-colors hover:text-foreground">
            {categoryText(tool.category, lang).title}
          </a>
        </nav>
        <header className="mt-5 flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-[0.875rem] bg-gradient-brand text-brand-ink">
            <tool.icon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h1 className="text-4xl leading-none font-semibold tracking-[-0.04em]">{text.title}</h1>
              <div className="flex items-center gap-2">
                <ShareButton tool={tool} />
                <NoUploadBadge className="rounded-full border bg-card px-2.5 py-1" />
              </div>
            </div>
            {about}
          </div>
        </header>
      </div>

      {/* Phone: what the tool does, before the tool, so the first screen explains itself. */}
      <div className="mb-4 lg:hidden">{about}</div>

      {/* Phone: the embed and API panels open from the "⋯" menu; this leads back to the tool. */}
      {mode !== 'use' && (
        <button
          type="button"
          onClick={() => setMode('use')}
          className="mb-4 inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm font-medium hover:bg-accent lg:hidden"
        >
          <ChevronLeft className="size-4" />
          {t('Kembali ke tool', 'Back to the tool')}
        </button>
      )}
      {mode === 'web' && <EmbedPanel tool={tool} />}
      {mode === 'api' && api && <ApiPanel tool={tool} url={api} />}

      {/* The tool stays mounted while another tab is open, so nothing picked is lost. */}
      <div className={cn('lg:mt-8', mode !== 'use' && 'max-lg:hidden')}>
        <ProGate pro={tool.pro}>
          <ToolBoundary key={tool.slug}>
            <Suspense fallback={loading}>
              <Component key={tool.slug} />
            </Suspense>
          </ToolBoundary>
        </ProGate>
      </div>

      {/* The maker, under the result: a face and a coffee button, never a pop-up. */}
      <MakerCard className={cn('mt-6 lg:mt-8', mode !== 'use' && 'max-lg:hidden')} />

      {/* What we sell (embed, API) stays in sight on a laptop; the rest folds away below. */}
      {/* A laptop shows them under the tool; a phone keeps them in the "⋯" menu and under "About this tool". */}
      {sells && (
        <div className="max-lg:hidden">
          <ToolExtras tool={tool} onEmbed={openInstall} />
        </div>
      )}

      {/*
        Everything that is not the tool sits behind one quiet line: what it does,
        why it is safe, questions, related tools and the embed code. It stays in
        the page (a closed <details>), so search engines still read it.
      */}
      <details ref={aboutRef} className={cn('group/about mt-6 lg:mt-8', mode !== 'use' && 'max-lg:hidden')}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl py-2 text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
          {/* A laptop already says this next to the title. */}
          <span className="inline-flex min-w-0 items-center gap-2 font-mono text-xs lg:invisible">
            <ShieldCheck className="size-4 shrink-0 text-brand-2" />
            <span className="truncate">{t('Diproses di perangkatmu', 'Runs on your device')}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm">
            {t('Tentang tool ini', 'About this tool')}
            <ChevronDown className="size-4 transition-transform group-open/about:rotate-180" />
          </span>
        </summary>
        <div className="rise-in pt-3">
          <ToolAbout tool={tool} />
          {/* Embed code is for site owners on the web, not for people using the store apps. */}
          {sells && <InstallCard tool={tool} />}
        </div>
      </details>
    </section>
  )
}
