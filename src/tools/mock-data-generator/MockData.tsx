import { useEffect, useMemo, useState } from 'react'
import { Download, Shuffle } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { loadWilayah, type Wilayah } from '@/tools/cek-nik/nik'
import { FIELDS, generate, toCsv, toJson, toSql, type FieldKey } from './mock'

// Fake Indonesian test data for developers: names, dummy NIKs, birth dates,
// e-mail, phone numbers, addresses with real district/city/province names,
// jobs and companies, as a table, JSON, CSV or SQL INSERTs. Seeded, so the
// same seed gives the same rows.

const DEFAULT: FieldKey[] = ['id', 'nama', 'jenis_kelamin', 'nik', 'tanggal_lahir', 'email', 'no_hp', 'alamat', 'kota', 'provinsi']

export default function MockData() {
  const t = useT()
  const [fields, setFields] = useState<FieldKey[]>(DEFAULT)
  const [count, setCount] = useState('20')
  const [seed, setSeed] = useState(() => String(Math.floor(Math.random() * 1e6)))
  const [ages, setAges] = useState({ min: '18', max: '60' })
  const [format, setFormat] = useState<'json' | 'csv' | 'sql'>('json')
  const [table, setTable] = useState('users')
  const [w, setW] = useState<Wilayah | null>(null)
  useEffect(() => {
    void loadWilayah().then(setW)
  }, [])

  const n = Math.min(10000, Math.max(1, Math.round(num(count)) || 1))
  const rows = useMemo(() => generate({ count: n, seed: Math.round(num(seed)), minAge: num(ages.min), maxAge: num(ages.max), fields }, w), [n, seed, ages, fields, w])
  const text = useMemo(() => (format === 'json' ? toJson(rows) : format === 'csv' ? toCsv(rows, fields) : toSql(rows, fields, table)), [rows, format, fields, table])
  const toggle = (f: FieldKey) => setFields(fields.includes(f) ? fields.filter((x) => x !== f) : FIELDS.filter((x) => x === f || fields.includes(x)))
  const ext = format === 'sql' ? 'sql' : format

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{t('Kolom', 'Fields')}</p>
        <div className="flex flex-wrap gap-1.5">
          {FIELDS.map((f) => (
            <button key={f} type="button" role="checkbox" aria-checked={fields.includes(f)} onClick={() => toggle(f)} className={`rounded-full border px-2.5 py-1 font-mono text-xs ${fields.includes(f) ? 'border-brand-2 bg-brand-fill text-brand-ink' : 'text-muted-foreground'}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-5">
        <Field label={t('Jumlah baris (maks 10.000)', 'Rows (max 10,000)')} value={count} onChange={setCount} />
        <Field label={t('Umur min', 'Min age')} value={ages.min} onChange={(v) => setAges({ ...ages, min: v })} />
        <Field label={t('Umur maks', 'Max age')} value={ages.max} onChange={(v) => setAges({ ...ages, max: v })} />
        <Field label="Seed" value={seed} onChange={setSeed} />
        <button type="button" onClick={() => setSeed(String(Math.floor(Math.random() * 1e6)))} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-sm"><Shuffle className="size-4" />{t('Acak lagi', 'Reroll')}</button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Format', 'Format')} value={format} onChange={setFormat} options={[{ value: 'json', label: 'JSON' }, { value: 'csv', label: 'CSV' }, { value: 'sql', label: 'SQL' }]} />
        {format === 'sql' && <div className="w-40"><Field label={t('Nama tabel', 'Table name')} numeric={false} value={table} onChange={setTable} /></div>}
      </div>

      {fields.length > 0 && (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-xs">
            <thead className="bg-muted/60 text-left"><tr>{fields.map((f) => <th key={f} className="whitespace-nowrap px-2 py-1.5 font-mono">{f}</th>)}</tr></thead>
            <tbody className="divide-y">
              {rows.slice(0, 8).map((r, i) => (
                <tr key={i}>{fields.map((f) => <td key={f} className="whitespace-nowrap px-2 py-1">{String(r[f])}</td>)}</tr>
              ))}
            </tbody>
          </table>
          {rows.length > 8 && <p className="px-2 py-1 text-xs text-muted-foreground">{t(`…dan ${rows.length - 8} baris lagi`, `…and ${rows.length - 8} more rows`)}</p>}
        </div>
      )}
      <pre className="max-h-64 overflow-auto rounded-xl border bg-muted/40 p-3 text-xs">{text.length > 6000 ? `${text.slice(0, 6000)}\n…` : text}</pre>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label={t('Salin', 'Copy')} variant="outline" disabled={!fields.length} />
        <button type="button" disabled={!fields.length} onClick={() => downloadBlob(new Blob([text], { type: format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'application/sql' }), `mock-data.${ext}`)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Download className="size-4" />{t(`Unduh .${ext}`, `Download .${ext}`)}</button>
      </div>
      <Note>{t('Semua data palsu. NIK memakai kode wilayah asli tetapi selalu berakhiran 0000, nomor urut yang tidak pernah diterbitkan, jadi tidak mungkin milik orang sungguhan. Email ke example.com. Jangan dipakai untuk identitas asli.', 'All data is fake. NIKs use real region codes but always end in 0000, a sequence that is never issued, so they can’t belong to a real person. E-mail goes to example.com. Never use it as a real identity.')}</Note>
    </div>
  )
}
