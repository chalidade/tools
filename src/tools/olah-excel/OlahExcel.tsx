import { useMemo, useState } from 'react'
import { Download, Loader2, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { locale, tr, useT } from '@/lib/i18n'
import { buildCsv, buildWorkbook, readFile } from '../merge-excel/io'
import type { Table, Value } from '../merge-excel/table'
import { applyStep, asText, type FilterTest, type Step } from './ops'

type Op = Step['op']

const ACCEPT = '.xlsx,.csv,.tsv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const OPS: [Op, string, string][] = [
  ['dedupe', 'Hapus duplikat', 'Remove duplicates'],
  ['tidy', 'Rapikan spasi', 'Tidy spaces'],
  ['case', 'Huruf besar/kecil', 'Letter case'],
  ['phone', 'Format nomor HP', 'Phone number format'],
  ['text', 'Jadikan teks (NIK, angka panjang)', 'Make text (ID numbers, long numbers)'],
  ['split', 'Pecah kolom', 'Split a column'],
  ['join', 'Gabung kolom', 'Join columns'],
  ['fill', 'Isi sel kosong', 'Fill empty cells'],
  ['filter', 'Saring baris', 'Filter rows'],
  ['lookup', 'Gabung dua tabel (VLOOKUP)', 'Join two tables (VLOOKUP)'],
]
const TESTS: [FilterTest, string, string][] = [
  ['contains', 'mengandung', 'contains'],
  ['equals', 'sama dengan', 'equals'],
  ['starts', 'diawali', 'starts with'],
  ['empty', 'kosong', 'is empty'],
  ['gt', 'lebih dari', 'greater than'],
  ['lt', 'kurang dari', 'less than'],
]

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'

function Cols({ headers, value, onChange, label }: { headers: string[]; value: number[]; onChange: (v: number[]) => void; label: string }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-medium text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {headers.map((h, i) => (
          <label key={i} className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${value.includes(i) ? 'border-primary bg-primary/10 text-foreground' : 'text-muted-foreground'}`}>
            <input type="checkbox" className="sr-only" checked={value.includes(i)} onChange={() => onChange(value.includes(i) ? value.filter((x) => x !== i) : [...value, i].sort((a, b) => a - b))} />
            {h}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Pick({ headers, value, onChange, label }: { headers: string[]; value: number; onChange: (v: number) => void; label: string }) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className={field}>
        {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
      </select>
    </label>
  )
}

export default function OlahExcel() {
  const t = useT()
  const [history, setHistory] = useState<Table[]>([])
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [unmatched, setUnmatched] = useState<Value[][] | null>(null)

  const [op, setOp] = useState<Op>('dedupe')
  const [cols, setCols] = useState<number[]>([])
  const [col, setCol] = useState(0)
  const [ignoreCase, setIgnoreCase] = useState(true)
  const [caseMode, setCaseMode] = useState<'upper' | 'lower' | 'title'>('title')
  const [phoneTo, setPhoneTo] = useState<'08' | '62' | '+62'>('08')
  const [sep, setSep] = useState(' ')
  const [parts, setParts] = useState(2)
  const [joinName, setJoinName] = useState('')
  const [fillMode, setFillMode] = useState<'value' | 'above'>('above')
  const [value, setValue] = useState('')
  const [test, setTest] = useState<FilterTest>('contains')
  const [keep, setKeep] = useState(true)
  const [other, setOther] = useState<Table | null>(null)
  const [otherCol, setOtherCol] = useState(0)
  const [bring, setBring] = useState<number[]>([])
  const [inner, setInner] = useState(false)

  const table = history[history.length - 1]
  const fmt = (n: number) => n.toLocaleString(locale())
  const label = (id: string, en: string) => t(id, en)

  async function load(files: File[]) {
    setError('')
    setBusy(true)
    try {
      const tables = await readFile(files[0])
      setHistory([tables[0]])
      setLog([])
      setCols([])
      setCol(0)
      setUnmatched(null)
    } catch {
      setError(t("Tidak bisa dibaca. Pakai .xlsx atau .csv yang tidak rusak dan tidak dikunci password.", "Couldn't read that file. Use an .xlsx or .csv that isn't damaged or password-protected."))
    }
    setBusy(false)
  }

  async function loadOther(files: File[]) {
    setError('')
    try {
      const tables = await readFile(files[0])
      setOther(tables[0])
      setOtherCol(0)
      setBring([])
    } catch {
      setError(t('Tabel kedua tidak bisa dibaca.', "Couldn't read the second table."))
    }
  }

  function step(): Step | null {
    switch (op) {
      case 'dedupe': return cols.length ? { op, cols, ignoreCase } : null
      case 'tidy': case 'text': return cols.length ? { op, cols } : null
      case 'case': return cols.length ? { op, cols, mode: caseMode } : null
      case 'phone': return cols.length ? { op, cols, to: phoneTo } : null
      case 'split': return { op, col, sep, parts }
      case 'join': return cols.length > 1 ? { op, cols, sep, name: joinName } : null
      case 'fill': return cols.length ? { op, cols, mode: fillMode, value } : null
      case 'filter': return { op, col, test, value, keep }
      case 'lookup': return other && bring.length ? { op, col, other, otherCol, bring, inner } : null
    }
  }

  const ready = step()
  const describe = (o: Op) => {
    const [, id, en] = OPS.find((x) => x[0] === o)!
    return tr(id, en)
  }

  function run() {
    const s = step()
    if (!s || !table) return
    const out = applyStep(table, s)
    setHistory((h) => [...h, out.table])
    const note =
      s.op === 'dedupe' || s.op === 'filter'
        ? tr(`${fmt(out.changed)} baris dibuang`, `${fmt(out.changed)} rows removed`)
        : s.op === 'lookup'
          ? tr(`${fmt(out.changed)} cocok, ${fmt(out.unmatched?.length ?? 0)} tidak`, `${fmt(out.changed)} matched, ${fmt(out.unmatched?.length ?? 0)} not`)
          : tr(`${fmt(out.changed)} sel diubah`, `${fmt(out.changed)} cells changed`)
    setLog((l) => [...l, `${describe(s.op)} — ${note}`])
    setUnmatched(s.op === 'lookup' ? out.unmatched ?? [] : null)
    setCols([])
    setCol(0)
  }

  function undo() {
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h))
    setLog((l) => l.slice(0, -1))
    setUnmatched(null)
  }

  async function download(kind: 'xlsx' | 'csv') {
    if (!table) return
    setBusy(true)
    try {
      const base = table.name || 'data'
      if (kind === 'csv') downloadBlob(buildCsv({ name: base, headers: table.headers, rows: table.rows }), `${base}-${tr('rapi', 'clean')}.csv`)
      else downloadBlob(await buildWorkbook([{ name: base, headers: table.headers, rows: table.rows }]), `${base}-${tr('rapi', 'clean')}.xlsx`)
    } catch {
      setError(t('Gagal membuat file. Coba file yang lebih kecil.', "Couldn't create the file. Try a smaller one."))
    }
    setBusy(false)
  }

  async function downloadUnmatched() {
    if (!table || !unmatched) return
    const headers = table.headers.slice(0, table.headers.length - bring.length)
    downloadBlob(await buildWorkbook([{ name: tr('Tidak cocok', 'Unmatched'), headers, rows: unmatched }]), tr('tidak-cocok.xlsx', 'unmatched.xlsx'))
  }

  const preview = useMemo(() => table?.rows.slice(0, 8) ?? [], [table])

  return (
    <div className="space-y-6">
      {!table && <FileDrop accept={ACCEPT} label={t('Tarik file Excel/CSV ke sini', 'Drag an Excel/CSV file here')} busyLabel={busy ? t('Membaca file…', 'Reading file…') : undefined} onFiles={(l) => void load(l)} />}
      {error && <ErrorNote message={error} />}

      {table && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-muted-foreground">
              <span className="font-medium text-foreground">{table.name}</span> · {t(`${fmt(table.rows.length)} baris, ${table.headers.length} kolom`, `${fmt(table.rows.length)} rows, ${table.headers.length} columns`)}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={undo} disabled={history.length < 2}>
                <Undo2 />
                {t('Batalkan langkah', 'Undo step')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setHistory([]); setLog([]) }}>
                {t('Ganti file', 'Another file')}
              </Button>
            </div>
          </div>

          <div className="overflow-auto rounded-xl border">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/60">
                <tr>{table.headers.map((h, i) => <th key={i} className="whitespace-nowrap px-2 py-1.5 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {preview.map((r, i) => (
                  <tr key={i} className="border-t">
                    {table.headers.map((_, j) => <td key={j} className="whitespace-nowrap px-2 py-1">{asText(r[j])}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <label className="block space-y-1.5 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Langkah', 'Step')}</span>
              <select value={op} onChange={(e) => { setOp(e.target.value as Op); setCols([]); setCol(0) }} className={field}>
                {OPS.map(([o, id, en]) => <option key={o} value={o}>{label(id, en)}</option>)}
              </select>
            </label>

            {(op === 'dedupe' || op === 'tidy' || op === 'case' || op === 'phone' || op === 'text' || op === 'fill' || op === 'join') && (
              <Cols
                headers={table.headers}
                value={cols}
                onChange={setCols}
                label={op === 'dedupe' ? t('Dua baris dianggap sama jika kolom ini sama', 'Rows count as duplicates when these columns match') : op === 'join' ? t('Kolom yang digabung (pilih dua atau lebih)', 'Columns to join (pick two or more)') : t('Kolom', 'Columns')}
              />
            )}
            {op === 'dedupe' && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} className="size-4 accent-primary" />
                {t('Abaikan huruf besar/kecil (baris pertama dipertahankan)', 'Ignore letter case (the first row is kept)')}
              </label>
            )}
            {op === 'case' && (
              <Segmented label={t('Jadikan', 'Make')} value={caseMode} onChange={setCaseMode} options={[{ value: 'upper', label: 'UPPER' }, { value: 'lower', label: 'lower' }, { value: 'title', label: 'Title Case' }]} />
            )}
            {op === 'phone' && (
              <Segmented label={t('Format tujuan', 'Target format')} value={phoneTo} onChange={setPhoneTo} options={[{ value: '08', label: '08…' }, { value: '62', label: '62…' }, { value: '+62', label: '+62…' }]} />
            )}
            {op === 'text' && <p className="text-xs text-muted-foreground">{t('Angka disimpan sebagai teks supaya angka nol di depan dan 16 digit NIK tidak berubah. Angka yang sudah dibulatkan Excel (di atas 15 digit) tidak bisa dipulihkan — simpan kolom itu sebagai teks sejak awal.', 'Numbers are stored as text so leading zeros and 16-digit ID numbers stay intact. Digits Excel already rounded (past 15) cannot be recovered — keep that column as text from the start.')}</p>}
            {(op === 'split' || op === 'filter' || op === 'lookup') && <Pick headers={table.headers} value={col} onChange={setCol} label={op === 'lookup' ? t('Kolom kunci di tabel ini', 'Key column in this table') : op === 'split' ? t('Kolom yang dipecah', 'Column to split') : t('Kolom', 'Column')} />}
            {(op === 'split' || op === 'join') && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">{t('Pemisah (kosong = spasi)', 'Separator (empty = space)')}</span>
                  <input value={sep} onChange={(e) => setSep(e.target.value)} className={field} />
                </label>
                {op === 'split' ? (
                  <label className="block space-y-1.5 text-sm">
                    <span className="text-xs font-medium text-muted-foreground">{t('Jumlah kolom hasil', 'Number of new columns')}</span>
                    <input type="number" min={2} max={12} value={parts} onChange={(e) => setParts(Number(e.target.value) || 2)} className={field} />
                  </label>
                ) : (
                  <label className="block space-y-1.5 text-sm">
                    <span className="text-xs font-medium text-muted-foreground">{t('Nama kolom baru', 'New column name')}</span>
                    <input value={joinName} onChange={(e) => setJoinName(e.target.value)} className={field} />
                  </label>
                )}
              </div>
            )}
            {op === 'fill' && (
              <>
                <Segmented label={t('Isi dengan', 'Fill with')} value={fillMode} onChange={setFillMode} options={[{ value: 'above', label: t('Nilai di atasnya', 'Value above') }, { value: 'value', label: t('Nilai tetap', 'Fixed value') }]} />
                {fillMode === 'value' && <input value={value} onChange={(e) => setValue(e.target.value)} aria-label={t('Nilai', 'Value')} className={field} />}
              </>
            )}
            {op === 'filter' && (
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">{t('Jika sel', 'If the cell')}</span>
                  <select value={test} onChange={(e) => setTest(e.target.value as FilterTest)} className={field}>
                    {TESTS.map(([v, id, en]) => <option key={v} value={v}>{label(id, en)}</option>)}
                  </select>
                </label>
                {test !== 'empty' && (
                  <label className="block space-y-1.5 text-sm">
                    <span className="text-xs font-medium text-muted-foreground">{t('Nilai', 'Value')}</span>
                    <input value={value} onChange={(e) => setValue(e.target.value)} className={field} />
                  </label>
                )}
                <Segmented label={t('Baris yang cocok', 'Matching rows')} value={keep ? 'keep' : 'drop'} onChange={(v) => setKeep(v === 'keep')} options={[{ value: 'keep', label: t('Simpan', 'Keep') }, { value: 'drop', label: t('Buang', 'Remove') }]} />
              </div>
            )}
            {op === 'lookup' && (
              <div className="space-y-3">
                {!other ? (
                  <FileDrop accept={ACCEPT} label={t('Tarik tabel kedua (Excel/CSV) ke sini', 'Drag the second table (Excel/CSV) here')} onFiles={(l) => void loadOther(l)} />
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">{other.name} · {t(`${fmt(other.rows.length)} baris`, `${fmt(other.rows.length)} rows`)}</p>
                    <Pick headers={other.headers} value={otherCol} onChange={setOtherCol} label={t('Kolom kunci di tabel kedua', 'Key column in the second table')} />
                    <Cols headers={other.headers} value={bring} onChange={setBring} label={t('Kolom yang dibawa ke tabel ini', 'Columns to bring over')} />
                    <Segmented label={t('Baris tanpa pasangan', 'Rows with no match')} value={inner ? 'inner' : 'left'} onChange={(v) => setInner(v === 'inner')} options={[{ value: 'left', label: t('Tetap, kolom kosong', 'Keep, blank columns') }, { value: 'inner', label: t('Buang', 'Remove') }]} />
                    <p className="text-xs text-muted-foreground">{t('Kunci dicocokkan tanpa memedulikan huruf besar/kecil dan spasi ganda.', 'Keys match ignoring letter case and extra spaces.')}</p>
                  </>
                )}
              </div>
            )}
            <Button onClick={run} disabled={!ready}>{t('Terapkan langkah', 'Apply step')}</Button>
          </div>

          {log.length > 0 && (
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              {log.map((l, i) => <li key={i}>{l}</li>)}
            </ol>
          )}

          {unmatched && (
            <div className="rounded-xl border bg-card p-3 text-sm">
              <p>
                {unmatched.length === 0
                  ? t('Semua baris menemukan pasangan.', 'Every row found a match.')
                  : t(`${fmt(unmatched.length)} baris tidak menemukan pasangan.`, `${fmt(unmatched.length)} rows found no match.`)}
              </p>
              {unmatched.length > 0 && (
                <Button variant="outline" size="sm" className="mt-2" onClick={() => void downloadUnmatched()}>
                  <Download />
                  {t('Unduh baris yang tidak cocok', 'Download unmatched rows')}
                </Button>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void download('xlsx')} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Download />}
              {t('Unduh XLSX', 'Download XLSX')}
            </Button>
            <Button variant="outline" onClick={() => void download('csv')} disabled={busy}>
              <Download />
              {t('Unduh CSV', 'Download CSV')}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
