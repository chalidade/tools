import { BookOpen, Code2, Coffee, Github, Shield, Workflow } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { openSupport } from '@/components/SupportSheet'
import { canAskSupport } from '@/lib/support'
import { apifyProfileUrl } from '@/lib/apify'
import { useLang, useT } from '@/lib/i18n'
import { isPlayApp } from '@/lib/platform'
import { pageUrl } from '@/lib/route'
import { isNativeApp } from '@/lib/native'

const link = 'inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground'

/** `quiet` drops the privacy line: a tool page already says it right under the tool. */
export function Footer({ className, quiet = false }: { className?: string; quiet?: boolean }) {
  const t = useT()
  const lang = useLang()
  return (
    <footer className={className}>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 border-t px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <Logo className="h-6" />
          {!quiet && (
            <span className="font-mono text-xs text-muted-foreground">
              {t('Semua diproses di browser · tidak ada yang di-upload', 'Everything runs in your browser · nothing is uploaded')}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-5">
          {!isNativeApp() && !isPlayApp() && (
            <a href={pageUrl('embed', lang)} className={link}>
              <Code2 className="size-4" />
              {t('Untuk website', 'For websites')}
            </a>
          )}
          {!isNativeApp() && !isPlayApp() && apifyProfileUrl() && (
            <a href={pageUrl('api', lang)} className={link}>
              <Workflow className="size-4" />
              API
            </a>
          )}
          {/* Static guide pages (scripts/guides.mjs), not in the iOS bundle. */}
          {!isNativeApp() && (
            <a href={`${import.meta.env.BASE_URL}guides/`} rel="external" className={link}>
              <BookOpen className="size-4" />
              {t('Panduan', 'Guides')}
            </a>
          )}
          <a href={`${import.meta.env.BASE_URL}privacy/`} rel="external" className={link}>
            <Shield className="size-4" />
            {t('Privasi', 'Privacy')}
          </a>
          {/* No tip link in the store apps: their rules allow only in-app purchase there. */}
          {canAskSupport() && (
            <button type="button" onClick={openSupport} className={link}>
              <Coffee className="size-4" />
              {t('Traktir kopi', 'Buy me a coffee')}
            </button>
          )}
          <a href="https://github.com/chalidade/tools" target="_blank" rel="noreferrer" className={link}>
            <Github className="size-4" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
