import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { PasswordInput } from '@/components/tool/PasswordInput'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Out = { id: number; hash?: string; match?: boolean; error?: string }

const field =
  'w-full rounded-xl border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function Bcrypt() {
  const t = useT()
  const [password, setPassword] = useState('')
  const [cost, setCost] = useState(10)
  const [hash, setHash] = useState('')
  const [checkHash, setCheckHash] = useState('')
  const [match, setMatch] = useState<boolean | null>(null)
  const [busy, setBusy] = useState<'hash' | 'check' | null>(null)
  const [error, setError] = useState('')
  const worker = useRef<Worker | null>(null)
  const seq = useRef(0)

  useEffect(() => () => worker.current?.terminate(), [])

  function run(msg: { op: 'hash'; password: string; cost: number } | { op: 'check'; password: string; hash: string }) {
    worker.current?.terminate()
    const w = new Worker(new URL('./bcrypt-worker.ts', import.meta.url), { type: 'module' })
    worker.current = w
    const id = ++seq.current
    setError('')
    setBusy(msg.op)
    w.onmessage = (e: MessageEvent<Out>) => {
      if (e.data.id !== id) return
      setBusy(null)
      w.terminate()
      if (e.data.error) setError(e.data.error)
      else if (msg.op === 'hash') {
        setHash(e.data.hash ?? '')
        setCheckHash(e.data.hash ?? '')
        setMatch(null)
      } else setMatch(e.data.match ?? false)
    }
    w.onerror = () => {
      setBusy(null)
      setError(t('Worker gagal dimuat.', 'The worker failed to load.'))
    }
    w.postMessage({ id, ...msg })
  }

  const tooLong = new TextEncoder().encode(password).length > 72

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <PasswordInput label={t('Password', 'Password')} value={password} onChange={setPassword} autoComplete="current-password" />
        {tooLong && (
          <p className="text-xs text-destructive">
            {t('bcrypt hanya membaca 72 byte pertama password; sisanya diabaikan.', 'bcrypt only reads the first 72 bytes of a password; the rest is ignored.')}
          </p>
        )}
        <label className="flex flex-wrap items-center gap-3 text-sm">
          {t('Cost (putaran = 2^cost)', 'Cost (rounds = 2^cost)')}
          <input type="range" min={4} max={14} value={cost} onChange={(e) => setCost(Number(e.target.value))} className="w-48" />
          <span className="font-mono">{cost}</span>
          {cost >= 13 && <span className="text-xs text-muted-foreground">{t('bisa makan beberapa detik', 'may take several seconds')}</span>}
        </label>
        <Button disabled={!password || busy !== null} onClick={() => run({ op: 'hash', password, cost })}>
          {busy === 'hash' ? t('Menghitung…', 'Hashing…') : t('Buat hash bcrypt', 'Create bcrypt hash')}
        </Button>
      </div>

      {error && <ErrorNote message={error} />}

      {hash && (
        <div className="flex items-center gap-3 rounded-xl border px-3 py-2">
          <code className="min-w-0 flex-1 text-xs break-all">{hash}</code>
          <CopyButton text={hash} />
        </div>
      )}

      <div className="space-y-2">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Cek password terhadap hash', 'Check the password against a hash')}
          <input
            value={checkHash}
            onChange={(e) => {
              setCheckHash(e.target.value)
              setMatch(null)
            }}
            spellCheck={false}
            placeholder="$2b$10$…"
            className={field + ' text-foreground'}
          />
        </label>
        <Button variant="outline" disabled={!password || !/^\$2[abxy]?\$\d\d\$.{53}$/.test(checkHash.trim()) || busy !== null} onClick={() => run({ op: 'check', password, hash: checkHash.trim() })}>
          {busy === 'check' ? t('Memeriksa…', 'Checking…') : t('Cek', 'Check')}
        </Button>
        {match !== null && (
          <p className={cn('flex items-center gap-2 text-sm', match ? 'text-brand-2' : 'text-destructive')}>
            {match ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
            {match ? t('Cocok: password sesuai dengan hash.', 'Match: the password fits the hash.') : t('Tidak cocok.', 'No match.')}
          </p>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {t(
          'Hash dibuat di browsermu (bcryptjs); password tidak dikirim ke mana pun. Tiap hash memakai salt acak, jadi password yang sama menghasilkan hash berbeda, dan itu normal: pakai "Cek" untuk membandingkan. Cost 10–12 umum untuk login.',
          'The hash is made in your browser (bcryptjs); the password is never sent anywhere. Each hash has a random salt, so the same password gives different hashes, which is normal: use "Check" to compare. Cost 10–12 is typical for logins.',
        )}
      </p>
    </div>
  )
}
