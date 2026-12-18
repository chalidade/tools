import { lazy, Suspense, useEffect } from 'react'
import { Header } from '@/components/Header'
import { ToolView } from '@/components/ToolView'
import { Footer } from '@/components/Footer'
import { SearchHome } from '@/components/SearchHome'
import { SupportToast } from '@/components/SupportToast'
import { SupportSheetHost } from '@/components/SupportSheet'
import { PaywallHost } from '@/components/Paywall'
import { LangSuggest } from '@/components/LangSuggest'
import { MigrateBar } from '@/components/MigrateBar'
import { routeQuery, useLinkNavigation, useRoute } from '@/lib/route'
import { API_SLUG, apiMeta, applyHead, embedMeta, EMBED_SLUG, homeMeta } from '@/lib/seo'
import { isNativeApp } from '@/lib/native'
import { isPlayApp } from '@/lib/platform'
import { findTool } from '@/tools/registry'
import { getLang, setLang, useLang } from '@/lib/i18n'
import { DownloadProgress } from '@/components/DownloadProgress'

// Pages most visits never open load on their own, keeping the first download small.
const AllTools = lazy(() => import('@/components/AllTools').then((m) => ({ default: m.AllTools })))
const EmbedPage = lazy(() => import('@/components/EmbedPage').then((m) => ({ default: m.EmbedPage })))
const ApiPage = lazy(() => import('@/components/ApiPage').then((m) => ({ default: m.ApiPage })))

function App() {
  useLinkNavigation()
  const route = useRoute()
  const tool = findTool(route.slug)
  // The page for site owners sells licenses: never inside the store apps.
  const embedPage = route.slug === EMBED_SLUG && !route.embed && !isNativeApp() && !isPlayApp()
  // So does the API page (paid Apify Actors).
  const apiPage = route.slug === API_SLUG && !route.embed && !isNativeApp() && !isPlayApp()

  // The address decides the language (/id/… is Indonesian, the rest English); a hash link
  // without one, like an embed, keeps the visitor's own language.
  useEffect(() => {
    if (route.lang && route.lang !== getLang()) setLang(route.lang, { remember: false })
  }, [route.lang])
  const lang = useLang()
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => {
    if (!tool) applyHead(embedPage ? embedMeta(lang) : apiPage ? apiMeta(lang) : homeMeta(lang))
  }, [tool, embedPage, apiPage, lang])
  // #/<tool>?embed — the tool alone, for an iframe on someone else's site.
  if (tool && route.embed) {
    const theme = routeQuery().get('theme')
    if (theme === 'light' || theme === 'dark') document.documentElement.classList.toggle('dark', theme === 'dark')
    return (
      <>
        <ToolView tool={tool} embed />
        <DownloadProgress embed />
      </>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <MigrateBar />
      <LangSuggest />
      <Header tool={tool} />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-dvh" />}>
          {tool ? (
            <ToolView tool={tool} />
          ) : embedPage ? (
            <EmbedPage />
          ) : apiPage ? (
            <ApiPage />
          ) : route.slug === 'all' ? (
            <AllTools />
          ) : (
            <SearchHome />
          )}
        </Suspense>
      </main>
      {/* The home page's search bar is fixed to the bottom of a phone's screen: leave room for it. */}
      <Footer quiet={!!tool} className={!tool && route.slug === '' ? 'max-lg:pb-24' : undefined} />
      <SupportToast />
      <SupportSheetHost />
      <PaywallHost />
      <DownloadProgress />
    </div>
  )
}

export default App
