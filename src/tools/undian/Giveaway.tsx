import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Gift, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { downloadBlob } from '@/lib/download'
import { locale, useT } from '@/lib/i18n'
import { randomInt } from './draw'
import { applyRules, drawDistinct, parseComments, sha256, type Rules } from './winners'

interface Result {
  winners: string[]
  backups: string[]
  at: Date
  hash: string
  participants: string[]
}

export default function Giveaway() {
  const t = useT()
  const [text, setText] = useState('')
  const [rules, setRules] = useState<Rules>({ keyword: '', minMentions: 0, exclude: [], unique: true })
  const [excludeText, setExcludeText] = useState('')
  const [winners, setWinners] = useState(1)
  const [backups, setBackups] = useState(1)
  const [rolling, setRolling] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [shown, setShown] = useState(0)
  const timer = useRef<number | null>(null)
  useEffect(() => () => void (timer.current && clearInterval(timer.current)), [])

  const all = useMemo(() => parseComments(text), [text])
  const valid = useMemo(() => applyRules(all, { ...rules, exclude: excludeText.split(/[\s,]+/) }), [all, rules, excludeText])
  const pool = valid.map((e) => e.user)
  const users = new Set(all.map((e) => e.user)).size

  async function draw() {
    if (!pool.length) return
    setResult(null)
    setShown(0)
    const picked = drawDistinct(pool, winners + backups)
    const participants = [...pool]
    const at = new Date()
    const hash = await sha256(participants.join('\n'))
    // Roll through names for a moment, then reveal one by one.
    let ticks = 0
    timer.current = window.setInterval(() => {
      setRolling(pool[randomInt(pool.length)])
      if (++ticks > 28) {
        clearInterval(timer.current!)
        timer.current = null
        setRolling(null)
        setResult({ winners: picked.slice(0, winners), backups: picked.slice(winners), at, hash, participants })
        let n = 0
        timer.current = window.setInterval(() => {
          setShown(++n)
          if (n >= picked.length) {
            clearInterval(timer.current!)
            timer.current = null
          }
        }, 700)
      }
    }, 80)
  }

  function proofText(r: Result) {
    return [
      t('BUKTI UNDIAN GIVEAWAY', 'GIVEAWAY DRAW PROOF'),
      `${t('Waktu', 'Time')}: ${r.at.toISOString()} (${r.at.toLocaleString(locale())})`,
      `${t('Aturan', 'Rules')}: ${[rules.keyword && `${t('kata kunci', 'keyword')} "${rules.keyword}"`, rules.minMentions && `${t('min. mention', 'min. mentions')} ${rules.minMentions}`, rules.unique && t('satu akun satu kesempatan', 'one entry per account')].filter(Boolean).join(', ') || '-'}`,
      `${t('Peserta sah', 'Valid entries')}: ${r.participants.length}`,
      `SHA-256 ${t('daftar peserta', 'of entry list')}: ${r.hash}`,
      '',
      `${t('Pemenang', 'Winners')}:`,
      ...r.winners.map((w, i) => `${i + 1}. @${w}`),
      ...(r.backups.length ? ['', `${t('Cadangan', 'Backups')}:`, ...r.backups.map((w, i) => `${i + 1}. @${w}`)] : []),
      '',
      `${t('Daftar peserta (urutan asli)', 'Entry list (original order)')}:`,
      ...r.participants,
      '',
    ].join('\n')
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  const order = result ? [...result.winners.map((w) => ({ w, backup: false })), ...result.backups.map((w) => ({ w, backup: true }))] : []
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-2">
          <textarea
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('Tempel komentar, satu per baris:\n@budi mau ikut! @teman1 @teman2\nsiti: semoga menang @andi', 'Paste comments, one per line:\n@budi count me in! @friend1 @friend2\nsiti: fingers crossed @andi')}
            className="w-full rounded-xl border bg-background p-3 font-mono text-sm"
            aria-label={t('Daftar komentar', 'Comment list')}
          />
          <p className="font-mono text-xs text-muted-foreground">
            {t(`${all.length} komentar dari ${users} akun · ${pool.length} peserta sah`, `${all.length} comments from ${users} accounts · ${pool.length} valid entries`)}
          </p>
        </div>
        <div className="h-fit space-y-3 rounded-2xl border bg-card p-4">
          <input className={field} placeholder={t('Kata kunci wajib (opsional)', 'Required keyword (optional)')} value={rules.keyword} onChange={(e) => setRules({ ...rules, keyword: e.target.value })} />
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Minimal tag teman', 'Minimum friends tagged')}
            <input type="number" min={0} max={10} value={rules.minMentions} onChange={(e) => setRules({ ...rules, minMentions: Math.max(0, +e.target.value || 0) })} className={field} />
          </label>
          <input className={field} placeholder={t('Kecualikan akun (mis. akun penyelenggara)', 'Exclude accounts (e.g. the host)')} value={excludeText} onChange={(e) => setExcludeText(e.target.value)} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={rules.unique} onChange={(e) => setRules({ ...rules, unique: e.target.checked })} />
            {t('Satu akun satu kesempatan', 'One entry per account')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Pemenang', 'Winners')}
              <input type="number" min={1} max={50} value={winners} onChange={(e) => setWinners(Math.max(1, +e.target.value || 1))} className={field} />
            </label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Cadangan', 'Backups')}
              <input type="number" min={0} max={20} value={backups} onChange={(e) => setBackups(Math.max(0, +e.target.value || 0))} className={field} />
            </label>
          </div>
          <Button className="w-full" disabled={!pool.length || !!rolling || !!timer.current} onClick={() => void draw()}>
            {result ? <RotateCcw /> : <Gift />}
            {result ? t('Undi ulang', 'Draw again') : t('Undi pemenang', 'Draw winners')}
          </Button>
        </div>
      </div>

      {(rolling || result) && (
        <div className="space-y-4 rounded-2xl border bg-card p-6 text-center">
          {rolling && <p className="font-mono text-4xl font-semibold text-muted-foreground sm:text-5xl">@{rolling}</p>}
          {result && (
            <>
              <ol className="mx-auto max-w-md space-y-2">
                {order.slice(0, shown).map(({ w, backup }, i) => (
                  <li key={w} className={`rise-in rounded-xl border px-4 py-3 ${backup ? '' : 'border-brand-2'}`}>
                    <span className="font-mono text-xs text-muted-foreground">
                      {backup ? `${t('Cadangan', 'Backup')} ${i - result.winners.length + 1}` : `${t('Pemenang', 'Winner')} ${i + 1}`}
                    </span>
                    <p className={`text-2xl font-semibold ${backup ? '' : 'text-brand-2'}`}>@{w}</p>
                  </li>
                ))}
              </ol>
              {shown >= order.length && (
                <div className="space-y-3">
                  <p className="font-mono text-[11px] break-all text-muted-foreground">
                    {result.at.toLocaleString(locale())} · {result.participants.length} {t('peserta', 'entries')} · SHA-256 {result.hash.slice(0, 16)}…
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <CopyButton variant="outline" text={proofText(result)} label={t('Salin hasil', 'Copy result')} />
                    <Button variant="outline" size="sm" onClick={() => downloadBlob(new Blob([proofText(result)], { type: 'text/plain' }), 'bukti-undian-giveaway.txt')}>
                      <Download />
                      {t('Unduh bukti (TXT)', 'Download proof (TXT)')}
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {t(
          'Diundi dengan crypto.getRandomValues tanpa bias. Bukti berisi waktu, aturan, daftar peserta, dan hash SHA-256-nya: siapa pun bisa menghitung ulang hash dari daftar yang sama untuk memastikan daftar tidak diubah setelah undian. Rekam layar saat mengundi untuk transparansi.',
          'Drawn with crypto.getRandomValues, without bias. The proof holds the time, rules, entry list and its SHA-256 hash: anyone can recompute the hash from the same list to check it was not changed after the draw. Record your screen while drawing for transparency.',
        )}
      </p>
    </div>
  )
}
