import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { useDownloadProgress } from '@/lib/warm'
import { cn } from '@/lib/utils'

const mb = (n: number) => (n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0)

/**
 * A big engine (an AI model) is on its way: say how far along, and that it is
 * once only. Hidden for quick downloads (from cache, or a fast line).
 */
export function DownloadProgress({ embed = false }: { embed?: boolean }) {
  const t = useT()
  const progress = useDownloadProgress()
  const [shown, setShown] = useState(false)
  const busy = !!progress
  useEffect(() => {
    if (!busy) {
      setShown(false)
      return
    }
    const id = setTimeout(() => setShown(true), 300)
    return () => clearTimeout(id)
  }, [busy])
  if (!progress || !shown) return null
  const pct = Math.min(100, Math.round((progress.loaded / progress.total) * 100))
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3', embed ? 'top-2' : 'top-16')}
    >
      <div className="rise-in w-full max-w-sm rounded-2xl border bg-popover px-4 py-3 shadow-xl">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Download className="size-4 shrink-0 text-brand-2" />
          <span className="flex-1">{t('Mengunduh mesin AI', 'Downloading the AI engine')}</span>
          <span className="tabular-nums text-muted-foreground">{pct}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-brand-2 transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">
          {mb(progress.loaded)} / {mb(progress.total)} MB ·{' '}
          {t('cukup sekali, berikutnya langsung jalan', 'only once, instant next time')}
        </p>
      </div>
    </div>
  )
}
