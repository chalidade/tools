import { useMemo, useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { compressV6, expandV6, info4, info6, parseCidr4, parseCidr6, split4, v4 } from './ip'

const inputCls =
  'w-full rounded-xl border bg-background px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <ul className="divide-y rounded-xl border">
      {rows.map(([k, v]) => (
        <li key={k} className="flex items-center gap-3 px-3 py-2">
          <span className="w-36 shrink-0 text-xs text-muted-foreground">{k}</span>
          <code className="min-w-0 flex-1 text-sm break-all">{v}</code>
          <CopyButton text={v} />
        </li>
      ))}
    </ul>
  )
}

function V4() {
  const t = useT()
  const [text, setText] = useState('192.168.1.130/26')
  const [newPrefix, setNewPrefix] = useState('')
  const r = useMemo(() => {
    try {
      const c = parseCidr4(text)
      const i = info4(c.ip, c.prefix)
      const np = newPrefix === '' ? null : Number(newPrefix)
      const sp = np !== null && np > i.prefix && np <= 32 ? split4(i.network, i.prefix, np) : null
      return { i, sp, error: '', npBad: np !== null && !(np > i.prefix && np <= 32) }
    } catch (e) {
      return { i: null, sp: null, error: e instanceof Error ? e.message : String(e), npBad: false }
    }
  }, [text, newPrefix])
  const i = r.i
  return (
    <div className="space-y-4">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        aria-label="IPv4 CIDR"
        placeholder={t('192.168.1.0/24 atau 192.168.1.0 255.255.255.0', '192.168.1.0/24 or 192.168.1.0 255.255.255.0')}
        className={inputCls}
      />
      {r.error && <ErrorNote message={r.error} />}
      {i && (
        <>
          <Rows
            rows={[
              [t('Alamat', 'Address'), v4(i.ip)],
              ['Netmask', `${v4(i.mask)} (/${i.prefix})`],
              ['Wildcard', v4(i.wildcard)],
              ['Network', v4(i.network)],
              ['Broadcast', v4(i.broadcast)],
              [t('Host pertama', 'First host'), v4(i.first)],
              [t('Host terakhir', 'Last host'), v4(i.last)],
              [t('Jumlah host', 'Usable hosts'), i.hosts.toLocaleString()],
              [t('Kelas · jenis', 'Class · scope'), `${i.cls} · ${i.scope}`],
              ['Binary', [i.ip].map((n) => v4(n).split('.').map((o) => Number(o).toString(2).padStart(8, '0')).join('.'))[0]],
            ]}
          />
          <div className="space-y-2 rounded-xl border p-4">
            <h3 className="text-sm font-medium">{t('Bagi jadi subnet lebih kecil', 'Split into smaller subnets')}</h3>
            <label className="flex flex-wrap items-center gap-2 text-sm">
              {t('Prefix baru', 'New prefix')} /
              <input
                type="number"
                min={i.prefix + 1}
                max={32}
                value={newPrefix}
                onChange={(e) => setNewPrefix(e.target.value)}
                placeholder={String(Math.min(32, i.prefix + 2))}
                className="w-20 rounded-lg border bg-background px-2 py-1 font-mono"
              />
              <span className="text-muted-foreground">
                {t(`lebih besar dari /${i.prefix}, sampai /32`, `larger than /${i.prefix}, up to /32`)}
              </span>
            </label>
            {r.npBad && <p className="text-sm text-destructive">{t('Prefix baru harus lebih besar dari prefix sekarang.', 'The new prefix must be larger than the current one.')}</p>}
            {r.sp && (
              <>
                <p className="text-xs text-muted-foreground">
                  {t(`${r.sp.total.toLocaleString()} subnet`, `${r.sp.total.toLocaleString()} subnets`)}
                  {r.sp.total > r.sp.rows.length && t(` (menampilkan ${r.sp.rows.length} pertama)`, ` (showing the first ${r.sp.rows.length})`)}
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="text-muted-foreground">
                      <tr>
                        <th className="py-1 pr-3">Network</th>
                        <th className="pr-3">{t('Rentang host', 'Host range')}</th>
                        <th>Broadcast</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.sp.rows.map((s) => (
                        <tr key={s.network} className="border-t">
                          <td className="py-1 pr-3">{v4(s.network)}/{s.prefix}</td>
                          <td className="pr-3">{v4(s.first)} – {v4(s.last)}</td>
                          <td>{v4(s.broadcast)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <CopyButton
                  variant="outline"
                  text={r.sp.rows.map((s) => `${v4(s.network)}/${s.prefix}`).join('\n')}
                />
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function V6() {
  const t = useT()
  const [text, setText] = useState('2001:db8:abcd:12::1/64')
  const r = useMemo(() => {
    try {
      const c = parseCidr6(text)
      return { i: info6(c.ip, c.prefix), error: '' }
    } catch (e) {
      return { i: null, error: e instanceof Error ? e.message : String(e) }
    }
  }, [text])
  const i = r.i
  return (
    <div className="space-y-4">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        aria-label="IPv6 CIDR"
        placeholder="2001:db8::1/64"
        className={inputCls}
      />
      {r.error && <ErrorNote message={r.error} />}
      {i && (
        <Rows
          rows={[
            [t('Singkat', 'Compressed'), compressV6(i.ip)],
            [t('Lengkap', 'Expanded'), expandV6(i.ip)],
            ['Prefix', `/${i.prefix}`],
            ['Network', `${compressV6(i.network)}/${i.prefix}`],
            [t('Alamat pertama', 'First address'), compressV6(i.first)],
            [t('Alamat terakhir', 'Last address'), compressV6(i.last)],
            [t('Jumlah alamat', 'Addresses'), i.count.toString()],
            [t('Jenis', 'Type'), i.kind],
          ]}
        />
      )}
    </div>
  )
}

export default function Subnet() {
  const t = useT()
  const [v, setV] = useState<'4' | '6'>('4')
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Versi', 'Version')}
        value={v}
        onChange={setV}
        options={[
          { value: '4', label: 'IPv4' },
          { value: '6', label: 'IPv6' },
        ]}
      />
      {v === '4' ? <V4 /> : <V6 />}
    </div>
  )
}
