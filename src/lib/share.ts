import { tr, type Lang } from '@/lib/i18n'
import { absoluteUrl } from '@/lib/seo'
import { toolText, type Tool } from '@/tools/registry'

/*
 * Sharing, so a result or a tool travels with toowl's name on it: the
 * device's own share sheet where there is one (phones, Safari, Edge), the
 * clipboard elsewhere. Nothing is sent anywhere by this site.
 */

const SITE = 'lab.covatom.com'

export type Shared = 'shared' | 'copied' | 'cancelled' | 'failed'

const cancelled = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'

/** The tool's page: "Kompres PDF — gratis, tanpa upload" plus its address. */
export async function shareTool(tool: Tool | undefined, lang: Lang): Promise<Shared> {
  const title = tool ? toolText(tool, lang).title : 'toowl'
  const url = absoluteUrl(tool?.slug ?? '', lang)
  const text = tool
    ? tr(`${title} gratis di toowl, langsung di browser tanpa upload.`, `${title}, free on toowl. Runs in your browser, nothing is uploaded.`)
    : tr('toowl: tools gratis yang jalan di browser, tanpa upload.', 'toowl: free tools that run in your browser, nothing is uploaded.')
  if (navigator.share) {
    try {
      await navigator.share({ title: `${title} · toowl`, text, url })
      return 'shared'
    } catch (e) {
      if (cancelled(e)) return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'copied'
  } catch {
    return 'failed'
  }
}

/** Can this file go to the share sheet (WhatsApp, email, …) from here? */
export function canShareFile(blob: Blob, name: string) {
  if (!navigator.canShare) return false
  try {
    return navigator.canShare({ files: [new File([blob], name, { type: blob.type })] })
  } catch {
    return false
  }
}

/** The saved file itself, with a short "made with toowl" line as its caption. */
export async function shareFile(blob: Blob, name: string, tool: Tool | undefined, lang: Lang): Promise<Shared> {
  const title = tool ? toolText(tool, lang).title : ''
  const text = title ? tr(`Dibuat dengan ${title} di ${SITE}`, `Made with ${title} on ${SITE}`) : tr(`Dibuat dengan ${SITE}`, `Made with ${SITE}`)
  try {
    await navigator.share({ files: [new File([blob], name, { type: blob.type })], text })
    return 'shared'
  } catch (e) {
    return cancelled(e) ? 'cancelled' : 'failed'
  }
}
