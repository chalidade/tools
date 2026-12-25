import { useEffect, useState } from 'react'
import { FileSpreadsheet, QrCode, Trash2 } from 'lucide-react'
import { Field, Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { qrMatrix, toCanvas, toSvg } from '@/tools/qr/render'
import { KEYS, build, emptyParams, normalizeUrl, parse, type Key, type Params, type Style } from './utm'

// UTM builder: a page address plus source, medium, campaign (and term,
// content, id) → the tagged link, ready to copy or as a QR code. Presets for
// the usual Indonesian channels, one campaign for many channels at once, and
// a tagged link pasted back in is split into its fields.

const PRESETS: [string, string][] = [
  ['instagram', 'social'],
  ['facebook', 'social'],
  ['tiktok', 'social'],
  ['whatsapp', 'chat'],
  ['youtube', 'video'],
  ['google', 'cpc'],
  ['meta', 'paid_social'],
  ['newsletter', 'email'],
  ['shopee', 'marketplace'],
  ['brosur', 'qr'],
]

interface Saved {
  url: string
  params: Params
  style: Style
  bulk: string
  history: string[]
}

export default function Utm() {
  const t = useT()
  const [s, setS] = useSaved<Saved>('utm-builder', () => ({ url: '', params: emptyParams(), style: { lower: true, space: '-' }, bulk: 'instagram, social\nwhatsapp, chat\nnewsletter, email', history: [] }))
  const [mode, setMode] = useState<'one' | 'bulk' | 'read'>('one')
  const [pasted, setPasted] = useState('')
  const [qr, setQr] = useState('')
  const setP = (k: Key, v: string) => setS({ ...s, params: { ...s.params, [k]: v } })
  const link = build(s.url, s.params, s.style)
  const ready = link && s.params.utm_source.trim() && s.params.utm_medium.trim() && s.params.utm_campaign.trim()
  const badUrl = s.url.trim() !== '' && !normalizeUrl(s.url)

  useEffect(() => {
    let live = true
    if (!ready || !link) {
      setQr('')
      return
    }
    void qrMatrix(link, 'M').then((m) => live && setQr(toSvg(m, { fg: '#000000', bg: '#ffffff', margin: 4, style: 'square', logo: null })))
    return () => {
      live = false
    }
  }, [ready, link])

  const remember = () => link && setS({ ...s, history: [link, ...s.history.filter((h) => h !== link)].slice(0, 20) })
  const qrPng = async () => {
    if (!link) return
    const c = await toCanvas(await qrMatrix(link, 'M'), { fg: '#000000', bg: '#ffffff', margin: 4, style: 'square', logo: null }, 1024)
    c.toBlob((b) => b && downloadBlob(b, `qr-${s.params.utm_campaign || 'utm'}.png`))
    remember()
  }

  const bulkRows = s.bulk
    .split('\n')
    .map((l) => l.split(/[,;\t]/).map((x) => x.trim()))
    .filter((x) => x[0])
    .map(([source, medium = '', content = '']) => ({ source, medium, content, link: build(s.url, { ...s.params, utm_source: source, utm_medium: medium || s.params.utm_medium, utm_content: content || s.params.utm_content }, s.style) }))
  const read = pasted.trim() ? parse(pasted) : null

  const labels: Record<Key, [string, string, string]> = {
    utm_source: [t('Sumber (utm_source)', 'Source (utm_source)'), 'instagram', t('Dari mana pengunjung datang', 'Where visitors come from')],
    utm_medium: [t('Medium (utm_medium)', 'Medium (utm_medium)'), 'social', t('Jenis saluran: social, cpc, email…', 'Channel type: social, cpc, email…')],
    utm_campaign: [t('Kampanye (utm_campaign)', 'Campaign (utm_campaign)'), 'promo-akhir-tahun', ''],
    utm_term: [t('Kata kunci (utm_term)', 'Term (utm_term)'), t('sepatu lari', 'running shoes'), t('Opsional, untuk iklan pencarian', 'Optional, for search ads')],
    utm_content: [t('Konten (utm_content)', 'Content (utm_content)'), 'banner-a', t('Opsional, membedakan versi iklan/tautan', 'Optional, tells ad or link versions apart')],
    utm_id: ['utm_id', 'q4-2026', t('Opsional, ID kampanye', 'Optional, campaign ID')],
  }

  return (
    <div className="space-y-5">
      <Segmented label={t('Mode', 'Mode')} value={mode} onChange={setMode} options={[{ value: 'one', label: t('Satu link', 'One link') }, { value: 'bulk', label: t('Banyak saluran', 'Many channels') }, { value: 'read', label: t('Baca link UTM', 'Read a UTM link') }]} />

      {mode !== 'read' && (
        <>
          <Field label={t('Alamat halaman', 'Page address')} numeric={false} type="url" value={s.url} onChange={(v) => setS({ ...s, url: v })} placeholder="https://tokoku.id/promo" />
          {badUrl && <ErrorNote message={t('Alamat belum valid. Contoh: https://tokoku.id/promo', 'Not a valid address yet. Example: https://myshop.com/promo')} />}
          {mode === 'one' && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{t('Preset saluran', 'Channel presets')}</p>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map(([src, med]) => (
                  <button key={src} type="button" onClick={() => setS({ ...s, params: { ...s.params, utm_source: src, utm_medium: med } })} className={`rounded-full border px-2.5 py-1 text-xs ${s.params.utm_source === src ? 'border-brand-2 text-brand-2' : ''}`}>
                    {src} / {med}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {KEYS.filter((k) => mode === 'one' || (k !== 'utm_source' && k !== 'utm_medium')).map((k) => (
              <Field key={k} label={labels[k][0]} numeric={false} value={s.params[k]} onChange={(v) => setP(k, v)} placeholder={labels[k][1]} hint={labels[k][2] || undefined} />
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.style.lower} onChange={(e) => setS({ ...s, style: { ...s.style, lower: e.target.checked } })} />{t('Huruf kecil semua', 'All lowercase')}</label>
            <Segmented label={t('Spasi jadi', 'Spaces become')} value={s.style.space} onChange={(space) => setS({ ...s, style: { ...s.style, space } })} options={[{ value: '-', label: '-' }, { value: '_', label: '_' }, { value: '%20', label: '%20' }]} />
          </div>
        </>
      )}

      {mode === 'one' && (
        <div className="space-y-3 rounded-xl border p-4">
          {ready ? (
            <>
              <p className="break-all font-mono text-sm">{link}</p>
              <div className="flex flex-wrap gap-2" onClick={remember}>
                <CopyButton text={link!} label={t('Salin link', 'Copy link')} variant="outline" />
                <button type="button" onClick={qrPng} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><QrCode className="size-4" />QR PNG</button>
              </div>
              {qr && <div className="size-36 rounded-lg bg-white p-1" dangerouslySetInnerHTML={{ __html: qr }} />}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t('Isi alamat, sumber, medium dan kampanye untuk membuat link.', 'Fill in the address, source, medium and campaign to build the link.')}</p>
          )}
        </div>
      )}

      {mode === 'bulk' && (
        <div className="space-y-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Satu saluran per baris: sumber, medium, konten (opsional)', 'One channel per line: source, medium, content (optional)')}
            <textarea rows={5} value={s.bulk} onChange={(e) => setS({ ...s, bulk: e.target.value })} className="w-full rounded-xl border bg-background px-3 py-2 font-mono text-sm text-foreground" />
          </label>
          {normalizeUrl(s.url) && s.params.utm_campaign.trim() && bulkRows.length > 0 && (
            <>
              <ul className="divide-y rounded-xl border text-sm">
                {bulkRows.map((r, i) => (
                  <li key={i} className="flex items-center gap-2 p-2">
                    <span className="w-28 shrink-0 text-xs text-muted-foreground">{r.source}</span>
                    <span className="min-w-0 flex-1 break-all font-mono text-xs">{r.link}</span>
                    {r.link && <CopyButton text={r.link} />}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={bulkRows.map((r) => `${r.source}\t${r.link}`).join('\n')} label={t('Salin semua', 'Copy all')} variant="outline" />
                <button type="button" onClick={() => saveXlsx(`utm-${s.params.utm_campaign || 'links'}.xlsx`, [{ name: 'UTM', rows: [['utm_source', 'utm_medium', 'utm_content', 'Link'], ...bulkRows.map((r) => [r.source, r.medium || s.params.utm_medium, r.content || s.params.utm_content, r.link])] }])} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
              </div>
            </>
          )}
        </div>
      )}

      {mode === 'read' && (
        <div className="space-y-3">
          <Field label={t('Tempel link ber-UTM', 'Paste a tagged link')} numeric={false} value={pasted} onChange={setPasted} placeholder="https://…?utm_source=…" />
          {pasted.trim() && !read && <ErrorNote message={t('Link tidak bisa dibaca.', 'The link could not be read.')} />}
          {read && (
            <>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl border p-4 text-sm">
                <dt className="text-muted-foreground">{t('Halaman', 'Page')}</dt><dd className="break-all font-mono text-xs">{read.base}</dd>
                {KEYS.filter((k) => read.params[k]).map((k) => (
                  <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono text-xs">{read.params[k]}</dd></div>
                ))}
              </dl>
              <button type="button" onClick={() => { setS({ ...s, url: read.base, params: read.params }); setMode('one') }} className="h-9 rounded-lg border px-3 text-sm">{t('Ubah link ini', 'Edit this link')}</button>
            </>
          )}
        </div>
      )}

      {s.history.length > 0 && mode === 'one' && (
        <details className="rounded-xl border p-3 text-sm">
          <summary className="cursor-pointer">{t(`Riwayat (${s.history.length})`, `History (${s.history.length})`)}</summary>
          <ul className="mt-2 space-y-1">
            {s.history.map((h) => (
              <li key={h} className="flex items-center gap-2"><span className="min-w-0 flex-1 break-all font-mono text-xs">{h}</span><CopyButton text={h} /></li>
            ))}
          </ul>
          <button type="button" onClick={() => setS({ ...s, history: [] })} className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground"><Trash2 className="size-3" />{t('Hapus riwayat', 'Clear history')}</button>
        </details>
      )}
      <Note>{t('Parameter UTM dibaca Google Analytics, Meta dan alat analitik lain untuk tahu asal pengunjung. Query dan #bagian link asli tetap dipertahankan. Semua dibuat di perangkat ini.', 'UTM parameters are read by Google Analytics, Meta and other analytics to tell where visitors came from. The link’s own query and #fragment are kept. Everything is built on this device.')}</Note>
    </div>
  )
}
