import { useState } from 'react'
import { X } from 'lucide-react'
import { setLang } from '@/lib/i18n'
import { getRoute, navigate, pageUrl, useRoute } from '@/lib/route'

// English is the main language at the root. A visitor whose browser speaks
// Indonesian (or Malay) and who never picked a language gets a small bar
// offering the Indonesian page. It never moves them on its own: the address
// decides the language, so a crawler always gets the page it asked for.

const DISMISSED = 'tools:lang-suggest'

function shouldOffer() {
  try {
    if (localStorage.getItem('tools:lang') || localStorage.getItem(DISMISSED)) return false
  } catch {
    return false
  }
  const langs = navigator.languages ?? [navigator.language]
  return langs.some((l) => /^(id|ms)\b/i.test(l))
}

export function LangSuggest() {
  const route = useRoute()
  const [open, setOpen] = useState(shouldOffer)
  if (!open || route.lang !== 'en' || route.embed) return null

  const close = () => {
    try {
      localStorage.setItem(DISMISSED, '1')
    } catch {
      // Shown again next visit; harmless.
    }
    setOpen(false)
  }
  const go = (e: React.MouseEvent) => {
    e.preventDefault()
    setLang('id')
    setOpen(false)
    navigate(pageUrl(getRoute().slug, 'id', location.search.slice(1)))
  }

  return (
    <div lang="id" className="flex items-center justify-center gap-3 border-b bg-card px-4 py-2 text-sm">
      <span className="text-muted-foreground">Halaman ini tersedia dalam Bahasa Indonesia.</span>
      <a href={pageUrl(route.slug, 'id')} onClick={go} className="font-medium underline underline-offset-2">
        Buka versi Indonesia
      </a>
      <button type="button" onClick={close} aria-label="Tutup" className="text-muted-foreground hover:text-foreground">
        <X className="size-4" />
      </button>
    </div>
  )
}
