import { useEffect, type ReactNode } from 'react'
import { Crown, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { openPaywall } from '@/components/Paywall'
import { useT } from '@/lib/i18n'
import { countProSave, FREE_PRO_SAVES, store, usePremium, useProSavesLeft } from '@/lib/premium'

/**
 * Wraps a tool marked `pro` (registry). Where a store sells Pro (the iOS app)
 * and this person has not bought it, each save or copy (`tools:saved`) uses
 * one of today's FREE_PRO_SAVES; with none left the tool gives way to a
 * locked card that opens the paywall. Everywhere else it renders the tool.
 */
export function ProGate({ pro, children }: { pro?: boolean; children: ReactNode }) {
  const t = useT()
  const premium = usePremium()
  const left = useProSavesLeft()
  const gated = !!pro && store() !== null && !premium

  useEffect(() => {
    if (!gated) return
    const onSave = () => countProSave()
    window.addEventListener('tools:saved', onSave)
    return () => window.removeEventListener('tools:saved', onSave)
  }, [gated])

  if (!gated) return <>{children}</>

  if (left === 0)
    return (
      <div className="rounded-2xl border bg-card p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border text-brand-2">
          <Lock className="size-5" />
        </span>
        <p className="mt-4 font-semibold">{t('Jatah gratis hari ini sudah habis', "Today's free saves are used up")}</p>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          {t(
            `Tool ini bagian dari toowl Pro. Besok ada ${FREE_PRO_SAVES}x simpan gratis lagi, atau buka tanpa batas dengan Pro.`,
            `This tool is part of toowl Pro. You get ${FREE_PRO_SAVES === 1 ? 'a free save' : `${FREE_PRO_SAVES} free saves`} again tomorrow, or unlock it without limits with Pro.`,
          )}
        </p>
        <Button className="mt-5 bg-brand-fill font-semibold text-brand-ink hover:bg-brand-fill/90" onClick={openPaywall}>
          <Crown /> {t('Lihat toowl Pro', 'See toowl Pro')}
        </Button>
      </div>
    )

  return (
    <>
      <button type="button" onClick={openPaywall} className="mb-3 flex w-full items-center gap-2 rounded-xl border bg-card px-3 py-2.5 text-left text-xs">
        <Crown className="size-4 shrink-0 text-brand-2" />
        <span className="flex-1 text-muted-foreground">
          {t(`Tool Pro: sisa ${left}x simpan gratis hari ini.`, `Pro tool: ${left} free ${left === 1 ? 'save' : 'saves'} left today.`)}
        </span>
        <span className="font-medium text-brand-2">{t('Upgrade', 'Upgrade')}</span>
      </button>
      {children}
    </>
  )
}
