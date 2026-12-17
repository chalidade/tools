import { Coffee } from 'lucide-react'
import { openSupport } from '@/components/SupportSheet'
import { useT } from '@/lib/i18n'
import { canAskSupport, gaveRecently } from '@/lib/support'

/**
 * A quiet note from the maker under every tool: a face, one sentence and a
 * coffee button. Always in the page (no pop-up), so it waits until the visitor
 * has their result. After "I already gave" it only says thank you. Never in the
 * store apps or an embed. The photo is public/maker.jpg.
 */
export function MakerCard({ className }: { className?: string }) {
  const t = useT()
  if (!canAskSupport()) return null
  const thanked = gaveRecently()
  return (
    <aside className={className}>
      <div className="flex items-center gap-3 rounded-2xl border bg-card p-3 pr-4 sm:gap-4 sm:p-4">
        <img
          src={`${import.meta.env.BASE_URL}maker.jpg`}
          alt="Chalid"
          width={56}
          height={56}
          loading="lazy"
          className="size-12 shrink-0 rounded-full object-cover sm:size-14"
        />
        <p className="min-w-0 flex-1 text-sm">
          <span className="block font-semibold tracking-tight">{t('Halo, aku Chalid 👋', 'Hi, I’m Chalid 👋')}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground text-pretty">
            {thanked
              ? t('Terima kasih sudah mendukung toowl. Itu yang bikin semua tool ini tetap gratis.', 'Thank you for supporting toowl. That’s what keeps every tool here free.')
              : t('Aku bikin toowl sendiri: gratis, tanpa iklan, file tidak di-upload. Kalau terbantu, traktir kopi ya.', 'I make toowl on my own: free, no ads, nothing uploaded. If it helped, buy me a coffee.')}
          </span>
        </p>
        {!thanked && (
          <button
            type="button"
            onClick={openSupport}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-brand px-3 text-sm font-semibold text-brand-ink transition-transform active:scale-[0.98]"
          >
            <Coffee className="size-4" />
            <span className="max-sm:hidden">{t('Traktir kopi', 'Buy a coffee')}</span>
            <span className="sm:hidden">{t('Traktir', 'Tip')}</span>
          </button>
        )}
      </div>
    </aside>
  )
}
