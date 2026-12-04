import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { daysSinceBackup, readBackup, saveBackup, WrongBackupError } from '@/lib/ledger'
import { useT } from '@/lib/i18n'

/**
 * Backup / restore buttons plus a nudge when the last backup is old. Data in
 * these tools lives only in this browser, so this is the only safety net.
 */
export function BackupBar<T>({ tool, hasData, getData, onRestore }: { tool: string; hasData: boolean; getData: () => Promise<T> | T; onRestore: (data: T) => Promise<void> | void }) {
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const [days, setDays] = useState(() => daysSinceBackup(tool))
  const [msg, setMsg] = useState('')
  const stale = hasData && (days === null || days >= 14)

  async function backup() {
    await saveBackup(tool, await getData())
    setDays(0)
    setMsg(t('Cadangan tersimpan.', 'Backup saved.'))
  }

  async function restore(file: File | undefined) {
    if (!file) return
    try {
      const data = await readBackup<T>(tool, file)
      if (hasData && !window.confirm(t('Ganti semua data di perangkat ini dengan isi file cadangan?', 'Replace all data on this device with the backup?'))) return
      await onRestore(data)
      setMsg(t('Data dipulihkan.', 'Data restored.'))
    } catch (e) {
      setMsg(e instanceof WrongBackupError ? t('File ini bukan cadangan dari tool ini.', 'This file is not a backup from this tool.') : t('Gagal membaca cadangan.', 'Could not read the backup.'))
    } finally {
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      {stale && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
          {days === null
            ? t('Data hanya ada di browser ini. Simpan cadangan supaya tidak hilang kalau data browser dihapus atau ganti HP.', 'Your data lives only in this browser. Save a backup so it isn’t lost if browser data is cleared or you change phones.')
            : t(`Cadangan terakhir ${days} hari lalu. Simpan cadangan baru.`, `Last backup was ${days} days ago. Save a new one.`)}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void backup()} disabled={!hasData} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50">
          <Download className="size-4" /> {t('Simpan cadangan', 'Save backup')}
        </button>
        <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
          <Upload className="size-4" /> {t('Pulihkan', 'Restore')}
        </button>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={(e) => void restore(e.target.files?.[0])} />
        {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
      </div>
    </div>
  )
}
