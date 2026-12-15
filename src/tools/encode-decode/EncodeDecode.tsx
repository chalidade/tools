import { useEffect, useMemo, useState } from 'react'
import { useRoute } from '@/lib/route'
import { ArrowDownUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useT } from '@/lib/i18n'
import { CLAIMS, relative, verifyJwt, type VerifyResult } from './jwt'
import { base64Decode, base64Encode, decodeJwt, htmlDecode, htmlEncode, urlDecode, urlEncode, type Mode } from './codec'

const area =
  'w-full resize-y rounded-xl border bg-background p-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function EncodeDecode() {
  const t = useT()
  // Landing pages open on their own tab (url-encode, jwt-decoder).
  const { slug } = useRoute()
  const [mode, setMode] = useState<Mode>(slug === 'url-encode' ? 'url' : slug === 'jwt-decoder' ? 'jwt' : 'base64')
  const [decode, setDecode] = useState(false)
  const [urlSafe, setUrlSafe] = useState(false)
  const [wholeUrl, setWholeUrl] = useState(false)
  const [input, setInput] = useState('')
  const [key, setKey] = useState('')
  const [verdict, setVerdict] = useState<VerifyResult | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const isJwt = mode === 'jwt'
  const result = useMemo(() => {
    if (!input) return { out: '', error: '' }
    try {
      if (isJwt) return { out: '', error: '', jwt: decodeJwt(input) }
      if (mode === 'base64') return { out: decode ? base64Decode(input) : base64Encode(input, urlSafe), error: '' }
      if (mode === 'url') return { out: decode ? urlDecode(input) : urlEncode(input, wholeUrl), error: '' }
      return { out: decode ? htmlDecode(input) : htmlEncode(input), error: '' }
    } catch (e) {
      return { out: '', error: e instanceof Error ? e.message : String(e) }
    }
  }, [input, mode, decode, urlSafe, wholeUrl, isJwt])
  const jwt = 'jwt' in result ? result.jwt : undefined
  const pretty = (v: unknown) => JSON.stringify(v, null, 2)
  const alg = jwt && jwt.header && typeof jwt.header === 'object' ? String((jwt.header as Record<string, unknown>).alg ?? '') : ''

  // The clock only runs while a token is shown, so "in 5 minutes" stays true.
  useEffect(() => {
    if (!jwt) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(id)
  }, [jwt])

  // Check the signature whenever the token, algorithm or key changes.
  useEffect(() => {
    let live = true
    setVerdict(null)
    if (!jwt || !key.trim()) return
    void verifyJwt(jwt.signingInput, jwt.signature, alg, key).then((v) => live && setVerdict(v))
    return () => {
      live = false
    }
  }, [jwt, alg, key])

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Jenis', 'Type')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'base64', label: 'Base64' },
          { value: 'url', label: 'URL' },
          { value: 'html', label: 'HTML' },
          { value: 'jwt', label: 'JWT' },
        ]}
      />
      {!isJwt && (
        <div className="flex flex-wrap items-end gap-4">
          <Segmented
            label={t('Arah', 'Direction')}
            value={decode ? 'dec' : 'enc'}
            onChange={(v) => setDecode(v === 'dec')}
            options={[
              { value: 'enc', label: t('Encode', 'Encode') },
              { value: 'dec', label: t('Decode', 'Decode') },
            ]}
          />
          {mode === 'base64' && !decode && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />
              {t('Aman untuk URL (- dan _, tanpa =)', 'URL-safe (- and _, no =)')}
            </label>
          )}
          {mode === 'url' && !decode && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={wholeUrl} onChange={(e) => setWholeUrl(e.target.checked)} />
              {t('Seluruh URL (biarkan : / ? & =)', 'Whole URL (keep : / ? & =)')}
            </label>
          )}
        </div>
      )}

      <div className="space-y-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={7}
          spellCheck={false}
          aria-label={t('Masukan', 'Input')}
          placeholder={isJwt ? t('Tempel token JWT di sini…', 'Paste a JWT here…') : t('Ketik atau tempel teks…', 'Type or paste text…')}
          className={area}
        />
        {!isJwt && (
          <Button
            variant="outline"
            size="sm"
            disabled={!result.out}
            onClick={() => {
              setInput(result.out)
              setDecode(!decode)
            }}
          >
            <ArrowDownUp />
            {t('Pakai hasil sebagai masukan', 'Use result as input')}
          </Button>
        )}
      </div>

      {result.error && <ErrorNote message={result.error} />}

      {!isJwt && result.out && (
        <div className="space-y-2">
          <textarea readOnly value={result.out} rows={7} aria-label={t('Hasil', 'Result')} className={area} />
          <CopyButton text={result.out} variant="outline" />
        </div>
      )}

      {jwt && (
        <div className="space-y-4">
          {(['header', 'payload'] as const).map((k) => (
            <div key={k} className="space-y-1">
              <h3 className="text-sm font-medium">{k === 'header' ? 'Header' : 'Payload'}</h3>
              <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-3 text-xs">{pretty(jwt[k])}</pre>
              <CopyButton text={pretty(jwt[k])} variant="outline" />
            </div>
          ))}
          {jwt.times.length > 0 && (
            <ul className="space-y-1 text-sm">
              {jwt.times.map((x) => {
                const diff = x.date.getTime() - now
                const bad = (x.name === 'exp' && diff < 0) || (x.name === 'nbf' && diff > 0)
                return (
                  <li key={x.name}>
                    <span className="font-mono">{x.name}</span>: {x.date.toLocaleString(locale())}
                    <span className={bad ? ' text-destructive' : ' text-muted-foreground'}>
                      {' '}
                      · {relative(diff)}
                      {x.name === 'exp' && ` · ${diff < 0 ? t('sudah kedaluwarsa', 'expired') : t('masih berlaku', 'still valid')}`}
                      {x.name === 'nbf' && diff > 0 && ` · ${t('belum berlaku', 'not valid yet')}`}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          {jwt.payload !== null && typeof jwt.payload === 'object' && (
            <div className="space-y-1">
              <h3 className="text-sm font-medium">{t('Klaim', 'Claims')}</h3>
              <ul className="divide-y rounded-xl border text-sm">
                {Object.entries(jwt.payload as Record<string, unknown>).map(([k, v]) => (
                  <li key={k} className="flex flex-wrap gap-x-3 px-3 py-1.5">
                    <code className={'shrink-0 ' + (CLAIMS[k] ? 'text-brand-2' : 'text-muted-foreground')}>{k}</code>
                    <code className="min-w-0 flex-1 break-all">{typeof v === 'string' ? v : JSON.stringify(v)}</code>
                    {CLAIMS[k] && <span className="w-full text-xs text-muted-foreground sm:w-auto">{t(CLAIMS[k][0], CLAIMS[k][1])}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="space-y-2 rounded-xl border p-4">
            <h3 className="text-sm font-medium">{t('Verifikasi tanda tangan', 'Verify the signature')}</h3>
            <p className="text-xs text-muted-foreground">
              {t(`Algoritma token: ${alg || '—'}. `, `Token algorithm: ${alg || '—'}. `)}
              {alg.startsWith('HS')
                ? t('Tempel secret-nya (teks biasa).', 'Paste the secret (plain text).')
                : t('Tempel kunci publik (PEM "BEGIN PUBLIC KEY") atau JWK.', 'Paste the public key (PEM "BEGIN PUBLIC KEY") or a JWK.')}
            </p>
            <textarea
              value={key}
              onChange={(e) => setKey(e.target.value)}
              rows={alg.startsWith('HS') ? 2 : 5}
              spellCheck={false}
              aria-label={t('Secret atau kunci publik', 'Secret or public key')}
              className={area}
            />
            {verdict && (
              <p className={verdict.problem ? 'text-sm text-destructive' : verdict.ok ? 'text-sm text-brand-2' : 'text-sm text-destructive'}>
                {verdict.problem ?? (verdict.ok ? t('Tanda tangan valid.', 'The signature is valid.') : t('Tanda tangan TIDAK cocok.', 'The signature does NOT match.'))}
              </p>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'Tanda tangan baru diperiksa bila kamu mengisi secret atau kunci publik; tanpa itu isi token hanya dibaca. Token dan kunci tidak dikirim ke mana pun (Web Crypto di browsermu).',
              'The signature is checked only when you enter a secret or public key; otherwise the token is just read. The token and key never leave your browser (Web Crypto).',
            )}
          </p>
        </div>
      )}
    </div>
  )
}
