import { useState } from 'react'
import { X } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { clearMigrationPending, importRest, migrationPending } from '@/lib/migrate'

// Shown after a visitor arrives from toowl.my.id with more saved there than
// fits in an address (usually a vault): one click brings it over (lib/migrate.ts).

export function MigrateBar() {
  const t = useT()
  const [state, setState] = useState<'offer' | 'busy' | 'done' | 'failed' | 'hidden'>(() => (migrationPending() ? 'offer' : 'hidden'))
  const [count, setCount] = useState(0)
  if (state === 'hidden') return null

  const close = () => {
    clearMigrationPending()
    setState('hidden')
  }
  const start = async () => {
    setState('busy')
    try {
      const n = await importRest()
      setCount(n)
      clearMigrationPending()
      setState('done')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b bg-card px-4 py-2 text-sm">
      {state === 'done' ? (
        <span>{count ? t(`Data dan Brankas dipindahkan (${count} file).`, `Data and Vault moved (${count} files).`) : t('Data dipindahkan.', 'Data moved.')}</span>
      ) : (
        <>
          <span className="text-muted-foreground">
            {state === 'failed'
              ? t('Belum berhasil. Izinkan jendela kecil (pop-up), lalu coba lagi.', 'That did not work. Allow the small window (pop-up) and try again.')
              : t('toowl pindah dari toowl.my.id. Bawa data dan Brankas-mu ke sini?', 'toowl moved from toowl.my.id. Bring your data and Vault here?')}
          </span>
          <button type="button" onClick={start} disabled={state === 'busy'} className="font-medium underline underline-offset-2 disabled:opacity-60">
            {state === 'busy' ? t('Memindahkan…', 'Moving…') : t('Pindahkan', 'Move it')}
          </button>
        </>
      )}
      <button type="button" onClick={close} aria-label={t('Tutup', 'Close')} className="text-muted-foreground hover:text-foreground">
        <X className="size-4" />
      </button>
    </div>
  )
}
