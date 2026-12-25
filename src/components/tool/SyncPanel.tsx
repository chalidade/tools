import { useEffect, useState } from 'react'
import { Cloud, CloudOff, Link2, Loader2, QrCode, RefreshCw, ShieldCheck, Unplug } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { inputCls } from '@/components/tool/Form'
import { enableSync, isSecret, joinSync, leaveSync, pairingLink, syncNow, useSyncState } from '@/lib/sync'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** The secret in a pasted pairing link or bare code, if any. */
function secretFrom(s: string) {
  const m = s.trim().match(/(?:#sync=)?([A-Za-z0-9_-]{43})\s*$/)
  return m && isSecret(m[1]) ? m[1] : null
}

function hashSecret() {
  const m = location.hash.match(/^#sync=([A-Za-z0-9_-]{43})$/)
  return m ? m[1] : null
}

function clearHash() {
  history.replaceState(history.state, '', location.pathname + location.search)
}

function ago(ts: number, t: (id: string, en: string) => string) {
  const s = Math.round((Date.now() - ts) / 1000)
  if (s < 45) return t('baru saja', 'just now')
  const m = Math.round(s / 60)
  if (m < 60) return t(`${m} menit lalu`, `${m} min ago`)
  return new Date(ts).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function Qr({ text }: { text: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    void import('@/tools/qr/render').then(async ({ qrMatrix, toSvg }) => {
      const m = await qrMatrix(text, 'M')
      if (live) setSvg(toSvg(m, { fg: '#000000', bg: '#ffffff', margin: 3, style: 'square', logo: null }))
    })
    return () => {
      live = false
    }
  }, [text])
  return svg ? <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt="QR" className="size-48 rounded-lg" /> : <div className="size-48 animate-pulse rounded-lg bg-muted" />
}

/**
 * Device-to-device sync for tools built on `@/lib/sync`: turn it on, pair
 * another device by link or QR, see the status. One pairing covers every
 * synced tool on this device.
 */
export function SyncPanel({ toolName }: { toolName: string }) {
  const t = useT()
  const s = useSyncState()
  const [incoming, setIncoming] = useState<string | null>(() => hashSecret())
  const [showPair, setShowPair] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onHash = () => setIncoming(hashSecret())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (incoming && s.secret === incoming) {
      clearHash()
      setIncoming(null)
    }
  }, [incoming, s.secret])

  const run = async (f: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await f()
    } finally {
      setBusy(false)
    }
  }

  if (!s.available)
    return (
      <section className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
        <p className="flex items-center gap-2 font-medium text-foreground">
          <CloudOff className="size-4" /> {t('Sinkron antar perangkat', 'Sync between devices')}
        </p>
        <p className="mt-1">
          {window.isSecureContext
            ? t('Segera hadir. Untuk sekarang, pindahkan data dengan Simpan cadangan → Pulihkan.', 'Coming soon. For now, move data with Save backup → Restore.')
            : t('Sinkron butuh halaman https. Di sini, pindahkan data dengan Simpan cadangan → Pulihkan.', 'Sync needs an https page. Here, move data with Save backup → Restore.')}
        </p>
      </section>
    )

  if (incoming && s.secret !== incoming)
    return (
      <section className="space-y-3 rounded-xl border-2 border-brand-2 p-4">
        <p className="flex items-center gap-2 font-semibold">
          <Link2 className="size-4" /> {t('Sambungkan perangkat ini?', 'Connect this device?')}
        </p>
        <p className="text-sm text-muted-foreground">
          {s.enabled
            ? t(
                'Perangkat ini sudah tersambung ke grup sinkron lain. Pindah ke grup dari link ini? Data di perangkat ini ikut digabung ke sana.',
                'This device already syncs with another group. Switch to the group in this link? Data on this device is merged into it.',
              )
            : t(
                'Data dari perangkat lain akan muncul di sini, dan data yang sudah ada di perangkat ini digabung ke sana.',
                'Data from your other device will appear here, and what is already on this device is merged in.',
              )}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await joinSync(incoming)
                clearHash()
                setIncoming(null)
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" />} {t('Sambungkan', 'Connect')}
          </button>
          <button
            type="button"
            onClick={() => {
              clearHash()
              setIncoming(null)
            }}
            className="rounded-xl border px-4 py-2 text-sm hover:bg-muted"
          >
            {t('Batal', 'Cancel')}
          </button>
        </div>
      </section>
    )

  if (!s.enabled) {
    const pasted = secretFrom(code)
    return (
      <section className="space-y-3 rounded-xl border p-4">
        <p className="flex items-center gap-2 font-semibold">
          <Cloud className="size-4" /> {t('Sinkron antar perangkat', 'Sync between devices')}
        </p>
        <p className="text-sm text-muted-foreground">
          {t(
            `Buka ${toolName} yang sama di HP dan laptop. Data dienkripsi di perangkat ini sebelum dikirim; server hanya menyimpan data acak yang tidak bisa dibaca, dan kuncinya cuma ada di link pasangan. Tetap bisa dipakai offline, perubahan terkirim saat online.`,
            `Use the same ${toolName} on your phone and laptop. Data is encrypted on this device before it leaves; the server stores only unreadable ciphertext, and the key exists only in the pairing link. Works offline; changes go out when you're back online.`,
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await enableSync()
                setShowPair(true)
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />} {t('Aktifkan sinkron', 'Turn on sync')}
          </button>
        </div>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (pasted) void run(() => joinSync(pasted))
          }}
        >
          <label className="min-w-0 flex-1 space-y-1 text-xs font-medium text-muted-foreground">
            {t('Sudah aktif di perangkat lain? Tempel link pasangannya', 'Already on at another device? Paste its pairing link')}
            <input value={code} onChange={(e) => setCode(e.target.value)} className={inputCls} placeholder="https://lab.covatom.com/…#sync=…" autoComplete="off" spellCheck={false} />
          </label>
          <button type="submit" disabled={!pasted || busy} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50">
            {t('Sambungkan', 'Connect')}
          </button>
        </form>
      </section>
    )
  }

  const link = pairingLink(s.secret!)
  const status =
    s.status === 'syncing'
      ? t('Menyinkron…', 'Syncing…')
      : s.status === 'offline'
        ? t(`Offline. ${s.pending} perubahan dikirim saat online.`, `Offline. ${s.pending} changes will go out when online.`)
        : s.status === 'error'
          ? s.error === 'auth'
            ? t('Kunci ditolak server. Sambungkan ulang dengan link dari perangkat lain.', 'The server rejected the key. Reconnect with a link from another device.')
            : s.error === 'full'
              ? t('Ruang sinkron penuh.', 'Sync space is full.')
              : t('Server sinkron sedang bermasalah. Dicoba lagi otomatis.', 'The sync server has a problem. Retrying automatically.')
          : s.lastSync
            ? t(`Tersinkron ${ago(s.lastSync, t)}`, `Synced ${ago(s.lastSync, t)}`)
            : t('Menunggu sinkron pertama…', 'Waiting for the first sync…')

  return (
    <section className="space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex flex-1 items-center gap-2 font-semibold">
          {s.status === 'syncing' ? <Loader2 className="size-4 animate-spin" /> : s.status === 'idle' ? <Cloud className="size-4 text-brand-2" /> : <CloudOff className="size-4 text-amber-600" />}
          {t('Sinkron aktif', 'Sync on')}
        </p>
        <button type="button" onClick={() => void syncNow()} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs hover:bg-muted">
          <RefreshCw className="size-3.5" /> {t('Sinkron sekarang', 'Sync now')}
        </button>
        <button type="button" onClick={() => setShowPair((v) => !v)} className={cn('inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs hover:bg-muted', showPair && 'bg-muted')}>
          <QrCode className="size-3.5" /> {t('Tambah perangkat', 'Add a device')}
        </button>
      </div>
      <p className={cn('text-sm', s.status === 'error' ? 'text-red-600' : 'text-muted-foreground')}>{status}</p>
      {showPair && (
        <div className="flex flex-col gap-4 rounded-xl bg-muted/40 p-3 sm:flex-row sm:items-start">
          <Qr text={link} />
          <div className="min-w-0 flex-1 space-y-2 text-sm">
            <p>{t('Pindai QR ini dengan kamera HP, atau buka link ini di perangkat lain:', 'Scan this QR with your phone camera, or open this link on the other device:')}</p>
            <p className="break-all rounded-md border bg-background p-2 font-mono text-xs">{link}</p>
            <CopyButton text={link} label={t('Salin link', 'Copy link')} variant="outline" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              {t(
                'Link ini adalah kuncinya: siapa pun yang memegangnya bisa membaca dan mengubah data. Bagikan hanya ke perangkatmu sendiri atau orang yang kamu percaya.',
                'This link is the key: anyone holding it can read and change the data. Share it only with your own devices or people you trust.',
              )}
            </p>
          </div>
        </div>
      )}
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">{t('Putuskan', 'Disconnect')}</summary>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t('Berhenti sinkron di perangkat ini? Datanya tetap ada di sini.', 'Stop syncing on this device? Its data stays here.'))) void leaveSync(false)
            }}
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted"
          >
            <Unplug className="size-3.5" /> {t('Putuskan perangkat ini', 'Disconnect this device')}
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  t(
                    'Hapus salinan terenkripsi di server dan putuskan perangkat ini? Perangkat lain yang masih tersambung akan mengunggahnya lagi, jadi putuskan juga di sana.',
                    'Delete the encrypted copy on the server and disconnect this device? Other devices still connected will upload it again, so disconnect them too.',
                  ),
                )
              )
                void leaveSync(true)
            }}
            className="rounded-md border px-2.5 py-1 text-red-600 hover:bg-muted"
          >
            {t('Hapus data di server', 'Delete server copy')}
          </button>
        </div>
        <p className="mt-2">{t('Data di server terhapus otomatis bila tidak ada perubahan selama setahun.', 'The server copy is deleted automatically after a year without changes.')}</p>
      </details>
    </section>
  )
}
