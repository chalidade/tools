import { useState } from 'react'
import { FileSpreadsheet, Trash2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Letter register for an office: incoming and outgoing letters with an
// automatic outgoing number from a pattern ({no}/{kode}/{unit}/{bulan}/{tahun},
// month in Roman numerals), restarting each year, searchable and exported.

type Dir = 'keluar' | 'masuk'
interface Letter {
  id: string
  dir: Dir
  seq: number
  number: string
  date: string
  party: string // to (out) or from (in)
  subject: string
  code: string
  note: string
}
interface Book {
  pattern: string
  unit: string
  pad: number
  letters: Letter[]
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const CODES: [string, string][] = [
  ['SK', 'Surat Keputusan'],
  ['SU', 'Surat Undangan'],
  ['SPm', 'Surat Permohonan'],
  ['ST', 'Surat Tugas'],
  ['SKet', 'Surat Keterangan'],
  ['SE', 'Surat Edaran'],
  ['PEM', 'Pemberitahuan'],
]

function makeNumber(pattern: string, seq: number, pad: number, code: string, unit: string, date: string) {
  const [y, m] = date.split('-')
  return pattern
    .replaceAll('{no}', String(seq).padStart(pad, '0'))
    .replaceAll('{kode}', code)
    .replaceAll('{unit}', unit)
    .replaceAll('{bulan}', ROMAN[Number(m) - 1] ?? '')
    .replaceAll('{bln}', m ?? '')
    .replaceAll('{tahun}', y ?? '')
}

export default function Agenda() {
  const t = useT()
  const [b, setB] = useSaved<Book>('agenda-surat-masuk-dan-keluar', () => ({ pattern: '{no}/{kode}/{unit}/{bulan}/{tahun}', unit: 'ADM', pad: 3, letters: [] }))
  const [dir, setDir] = useState<Dir>('keluar')
  const [f, setF] = useState({ date: todayIso(), party: '', subject: '', code: 'SU', note: '', number: '' })
  const [q, setQ] = useState('')
  const [view, setView] = useState<'semua' | Dir>('semua')
  const year = f.date.slice(0, 4)
  const nextSeq = Math.max(0, ...b.letters.filter((l) => l.dir === 'keluar' && l.date.startsWith(year)).map((l) => l.seq)) + 1
  const inSeq = Math.max(0, ...b.letters.filter((l) => l.dir === 'masuk' && l.date.startsWith(year)).map((l) => l.seq)) + 1
  const preview = makeNumber(b.pattern, nextSeq, b.pad, f.code, b.unit, f.date)
  const list = b.letters
    .filter((l) => (view === 'semua' || l.dir === view) && `${l.number} ${l.party} ${l.subject} ${l.note}`.toLowerCase().includes(q.toLowerCase()))
    .sort((x, y) => y.date.localeCompare(x.date) || y.seq - x.seq)
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

  const save = () => {
    if (!f.subject.trim() || !f.party.trim()) return
    const l: Letter = { id: rowId(), dir, seq: dir === 'keluar' ? nextSeq : inSeq, number: dir === 'keluar' ? preview : f.number.trim(), date: f.date, party: f.party.trim(), subject: f.subject.trim(), code: dir === 'keluar' ? f.code : '', note: f.note.trim() }
    setB({ ...b, letters: [...b.letters, l] })
    setF({ ...f, party: '', subject: '', note: '', number: '' })
  }
  const excel = () =>
    saveXlsx(`agenda-surat-${year}.xlsx`, (['keluar', 'masuk'] as Dir[]).map((d) => ({
      name: d === 'keluar' ? t('Surat keluar', 'Outgoing') : t('Surat masuk', 'Incoming'),
      rows: [[t('No. agenda', 'Seq'), t('Tanggal', 'Date'), t('Nomor surat', 'Letter no.'), d === 'keluar' ? t('Tujuan', 'To') : t('Dari', 'From'), t('Perihal', 'Subject'), t('Keterangan', 'Note')], ...b.letters.filter((l) => l.dir === d).sort((x, y) => x.date.localeCompare(y.date) || x.seq - y.seq).map((l) => [l.seq, l.date, l.number, l.party, l.subject, l.note])],
    })))

  return (
    <div className="space-y-5">
      <Stats cols={3}>
        <Stat label={t(`Surat keluar ${year}`, `Outgoing ${year}`)} value={nextSeq - 1} />
        <Stat label={t(`Surat masuk ${year}`, `Incoming ${year}`)} value={inSeq - 1} />
        <Stat label={t('Nomor keluar berikutnya', 'Next outgoing number')} value={<span className="font-mono text-base">{preview}</span>} />
      </Stats>

      <div className="space-y-3 rounded-xl border p-4">
        <Segmented label={t('Catat surat', 'Log a letter')} value={dir} onChange={setDir} options={[{ value: 'keluar', label: t('Keluar', 'Outgoing') }, { value: 'masuk', label: t('Masuk', 'Incoming') }]} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          {dir === 'keluar' ? (
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Kode/jenis', 'Code')}<input list="kode-surat" className={inputCls} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /><datalist id="kode-surat">{CODES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</datalist></label>
          ) : (
            <Field label={t('Nomor surat dari pengirim', 'Sender’s letter no.')} numeric={false} value={f.number} onChange={(v) => setF({ ...f, number: v })} />
          )}
          <Field label={dir === 'keluar' ? t('Tujuan', 'To') : t('Dari', 'From')} numeric={false} value={f.party} onChange={(v) => setF({ ...f, party: v })} />
          <Field label={t('Perihal', 'Subject')} numeric={false} value={f.subject} onChange={(v) => setF({ ...f, subject: v })} className="col-span-2" />
          <Field label={dir === 'keluar' ? t('Keterangan', 'Note') : t('Disposisi / keterangan', 'Routing / note')} numeric={false} value={f.note} onChange={(v) => setF({ ...f, note: v })} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={save} disabled={!f.subject.trim() || !f.party.trim()} className="h-10 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50">{dir === 'keluar' ? t(`Ambil nomor ${preview}`, `Take number ${preview}`) : t(`Catat (agenda ${inSeq})`, `Log (no. ${inSeq})`)}</button>
          {dir === 'keluar' && <CopyButton text={preview} label={t('Salin nomor', 'Copy number')} />}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <input className={`${inputCls} min-w-48 flex-1`} placeholder={t('Cari nomor, tujuan, perihal…', 'Search number, party, subject…')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="h-11 rounded-xl border bg-background px-2 text-sm" value={view} onChange={(e) => setView(e.target.value as typeof view)} aria-label={t('Tampilkan', 'Show')}><option value="semua">{t('Semua', 'All')}</option><option value="keluar">{t('Keluar', 'Outgoing')}</option><option value="masuk">{t('Masuk', 'Incoming')}</option></select>
        <button type="button" onClick={excel} disabled={!b.letters.length} className="inline-flex h-11 items-center gap-2 rounded-xl border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <ul className="divide-y rounded-xl border text-sm">
        {list.slice(0, 300).map((l) => (
          <li key={l.id} className="flex items-start gap-2 p-2.5">
            <span className={`mt-0.5 rounded px-1.5 text-[10px] font-bold uppercase ${l.dir === 'keluar' ? 'bg-brand-fill text-brand-ink' : 'bg-muted'}`}>{l.dir === 'keluar' ? t('Keluar', 'Out') : t('Masuk', 'In')}</span>
            <span className="flex-1"><b>{l.subject}</b><span className="block text-xs text-muted-foreground">{fmtD(l.date)} · {l.number || `#${l.seq}`} · {l.dir === 'keluar' ? t('kepada', 'to') : t('dari', 'from')} {l.party}{l.note ? ` · ${l.note}` : ''}</span></span>
            <button type="button" onClick={() => confirm(t('Hapus catatan surat ini? Nomornya tidak dipakai ulang.', 'Delete this record? Its number is not reused.')) && setB({ ...b, letters: b.letters.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
        {!list.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada surat.', 'No letters yet.')}</li>}
      </ul>

      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer text-sm font-medium">{t('Format nomor surat', 'Number format')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label={t('Pola', 'Pattern')} numeric={false} value={b.pattern} onChange={(v) => setB({ ...b, pattern: v })} className="col-span-2" hint="{no} {kode} {unit} {bulan} (I–XII) {bln} (01–12) {tahun}" />
          <Field label={t('Unit/instansi', 'Unit')} numeric={false} value={b.unit} onChange={(v) => setB({ ...b, unit: v })} />
          <Field label={t('Digit nomor', 'Digits')} value={String(b.pad)} onChange={(v) => setB({ ...b, pad: Math.min(6, Math.max(1, Number(v) || 1)) })} />
        </div>
      </details>
      <Note>{t('Nomor urut mulai lagi dari 1 setiap tahun. Agenda tersimpan di perangkat ini; simpan Excel sebagai arsip.', 'Numbering restarts at 1 each year. The register stays on this device; keep an Excel copy as the archive.')}</Note>
    </div>
  )
}
