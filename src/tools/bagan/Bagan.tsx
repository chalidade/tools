import { useMemo, useRef, useState } from 'react'
import { FileDown, ImagePlus, Network, Workflow } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { imageBytes } from '@/lib/bulk'
import { useT } from '@/lib/i18n'
import { layoutFlow, layoutOrg, orgFromRows, parseFlow, parseOrg, sceneSvg, type Person, type Scene } from './bagan'
import type { Table } from '../merge-excel/table'

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'

const ORG_SAMPLE = `Budi Santoso - Direktur Utama
  Ani Lestari - Manajer Keuangan
    Dedi - Staf Akuntansi
    Eka - Staf Pajak
  Cici Wulandari - Manajer HRD
  Faisal - Manajer Operasional
    Gita - Supervisor Gudang`

const FLOW_SAMPLE = `Mulai
Terima pesanan
Stok ada?
  Ya: Kemas barang
  Tidak: -> Terima pesanan
Kirim
Pembayaran lunas?
  Ya:
  Tidak: Tagih pelanggan
Selesai`

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

function withPhotos(nodes: Person[], photos: Map<string, string>): Person[] {
  return nodes.map((n) => ({ ...n, photo: photos.get(norm(n.name)), children: withPhotos(n.children, photos) }))
}

export default function Bagan() {
  const t = useT()
  const [mode, setMode] = useState<'org' | 'flow'>('org')
  const [orgText, setOrgText] = useState(ORG_SAMPLE)
  const [flowText, setFlowText] = useState(FLOW_SAMPLE)
  const [table, setTable] = useState<Table | null>(null)
  const [cols, setCols] = useState<[number, number, number]>([0, 1, 2])
  const [photos, setPhotos] = useState<Map<string, string>>(new Map())
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const photoRef = useRef<HTMLInputElement>(null)

  const { scene, svg, warn } = useMemo(() => {
    let s: Scene
    let warn = ''
    if (mode === 'org') {
      const roots = table
        ? orgFromRows(table.rows.map((r) => [String(r[cols[0]] ?? ''), String(r[cols[1]] ?? ''), String(r[cols[2]] ?? '')]))
        : parseOrg(orgText)
      s = layoutOrg(withPhotos(roots, photos))
    } else {
      const flow = parseFlow(flowText)
      if (flow.missing.length) warn = t(`Langkah tujuan tidak ditemukan: ${flow.missing.join(', ')}`, `Jump target not found: ${flow.missing.join(', ')}`)
      s = layoutFlow(flow)
    }
    return { scene: s, svg: s.boxes.length ? sceneSvg(s) : '', warn }
  }, [mode, orgText, flowText, table, cols, photos, t])

  async function readTable(files: File[]) {
    setError('')
    try {
      const { readFile } = await import('../merge-excel/io')
      const [first] = await readFile(files[0])
      setTable(first)
      const find = (re: RegExp, d: number) => {
        const i = first.headers.findIndex((h) => re.test(h))
        return i >= 0 ? i : Math.min(d, first.headers.length - 1)
      }
      setCols([find(/nama|name/i, 0), find(/jabatan|title|posisi|position|role/i, 1), find(/atasan|boss|manager|parent|reports/i, 2)])
    } catch {
      setError(t('File tidak bisa dibaca.', "Couldn't read that file."))
    }
  }

  async function addPhotos(files: File[]) {
    const next = new Map(photos)
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue
      try {
        const { bytes } = await imageBytes(f, { max: 160, jpeg: true, cover: 1 })
        let bin = ''
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
        next.set(norm(f.name.replace(/\.[^.]+$/, '')), `data:image/jpeg;base64,${btoa(bin)}`)
      } catch {
        // an unreadable photo is skipped
      }
    }
    setPhotos(next)
  }

  async function save(kind: 'svg' | 'png' | 'pdf') {
    setBusy(kind)
    setError('')
    try {
      const x = await import('./export')
      const name = mode === 'org' ? 'bagan-organisasi' : 'flowchart'
      const blob = kind === 'svg' ? x.svgBlob(svg) : kind === 'png' ? await x.svgToPng(svg, scene.width, scene.height) : await x.svgToPdf(svg, scene.width, scene.height)
      downloadBlob(blob, `${name}.${kind}`)
    } catch {
      setError(t('Gagal membuat berkas.', "Couldn't create the file."))
    }
    setBusy('')
  }

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Jenis', 'Type')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'org', label: t('Bagan organisasi', 'Org chart') },
          { value: 'flow', label: 'Flowchart' },
        ]}
      />

      {mode === 'org' ? (
        <section className="space-y-3 rounded-2xl border p-4">
          {!table ? (
            <>
              <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                {t('Satu orang per baris; menjorok ke kanan = bawahan. Pisahkan nama dan jabatan dengan " - ".', 'One person per line; indent = reports to the line above. Split name and title with " - ".')}
                <textarea className={field + ' font-mono'} rows={9} value={orgText} onChange={(e) => setOrgText(e.target.value)} spellCheck={false} />
              </label>
              <FileDrop accept=".xlsx,.csv,.txt" label={t('Tarik Excel/CSV (nama, jabatan, atasan) ke sini', 'Drop an Excel/CSV (name, title, boss) here')} onFiles={readTable} />
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-sm">
                {table.name} · {table.rows.length} {t('baris', 'rows')}
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {[t('Kolom nama', 'Name column'), t('Kolom jabatan', 'Title column'), t('Kolom atasan', 'Boss column')].map((label, k) => (
                  <label key={label} className="space-y-1 text-xs font-medium text-muted-foreground">
                    {label}
                    <select className={field} value={cols[k]} onChange={(e) => setCols((c) => c.map((v, i) => (i === k ? +e.target.value : v)) as [number, number, number])}>
                      {table.headers.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={() => setTable(null)}>
                {t('Pakai teks', 'Use text instead')}
              </Button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <input ref={photoRef} type="file" accept="image/*" multiple hidden onChange={(e) => void addPhotos([...(e.target.files ?? [])]).then(() => (e.target.value = ''))} />
            <Button variant="outline" size="sm" onClick={() => photoRef.current?.click()}>
              <ImagePlus /> {t('Foto (opsional)', 'Photos (optional)')}
            </Button>
            <span className="text-xs text-muted-foreground">
              {photos.size
                ? t(`${photos.size} foto. Nama file harus sama dengan nama orangnya (budi-santoso.jpg).`, `${photos.size} photo(s). A file name must match the person's name (budi-santoso.jpg).`)
                : t('Nama file = nama orang, mis. budi-santoso.jpg', 'File name = person name, e.g. budi-santoso.jpg')}
            </span>
            {photos.size > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setPhotos(new Map())}>
                {t('Hapus foto', 'Clear photos')}
              </Button>
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-2 rounded-2xl border p-4">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t(
              'Satu langkah per baris. Baris berakhiran "?" adalah keputusan; di bawahnya, baris menjorok "Ya: …" dan "Tidak: …". "Tidak: -> Nama langkah" kembali ke langkah itu.',
              'One step per line. A line ending in "?" is a decision; under it, indented "Yes: …" and "No: …" lines. "No: -> Step name" loops back to that step.',
            )}
            <textarea className={field + ' font-mono'} rows={10} value={flowText} onChange={(e) => setFlowText(e.target.value)} spellCheck={false} />
          </label>
        </section>
      )}

      {error && <ErrorNote message={error} />}
      {warn && <ErrorNote message={warn} />}

      {svg ? (
        <section className="space-y-3">
          <div className="overflow-auto rounded-xl border bg-white p-2" dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="flex flex-wrap gap-2">
            {(['png', 'svg', 'pdf'] as const).map((k) => (
              <Button key={k} variant={k === 'png' ? 'default' : 'outline'} disabled={!!busy} onClick={() => save(k)}>
                <FileDown /> {busy === k ? t('Membuat…', 'Creating…') : k.toUpperCase()}
              </Button>
            ))}
          </div>
        </section>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          {mode === 'org' ? <Network className="size-4" /> : <Workflow className="size-4" />}
          {t('Isi teks di atas untuk melihat bagan.', 'Fill in the text above to see the chart.')}
        </p>
      )}
    </div>
  )
}
