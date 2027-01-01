import { useEffect, useRef, useState } from 'react'
import { Download, Lock, Plus, Printer, Trash2, Upload } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { PasswordInput } from '@/components/tool/PasswordInput'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { BadPasswordError, STORE, createBook, hasBook, openBox, saveBook, sealedBackup, type Book, type Session, type Student, type Unlocked } from './lock'

// Counselling notes for school counsellors: students and their sessions
// (date, service, area, problem, what was done, follow-up, open/closed),
// encrypted with the counsellor's password on this device only, locked
// again after 10 idle minutes or on demand; an encrypted backup file to
// move or keep; one student's record printed for a case conference.

const KINDS: [string, string][] = [['Konseling individual', 'Individual counselling'], ['Konseling kelompok', 'Group counselling'], ['Bimbingan klasikal', 'Classroom guidance'], ['Konsultasi orang tua', 'Parent consultation'], ['Kunjungan rumah', 'Home visit'], ['Konferensi kasus', 'Case conference'], ['Alih tangan kasus (referal)', 'Referral']]
const AREAS: [string, string][] = [['Pribadi', 'Personal'], ['Sosial', 'Social'], ['Belajar', 'Learning'], ['Karier', 'Career']]
const IDLE = 10 * 60_000

export default function Konseling() {
  const t = useT()
  const [exists, setExists] = useState(hasBook)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [u, setU] = useState<Unlocked | null>(null)
  const [book, setBook] = useState<Book | null>(null)
  const [at, setAt] = useState('')
  const [q, setQ] = useState('')
  const [sure, setSure] = useState('')
  const last = useRef(Date.now())
  const lock = () => { setU(null); setBook(null); setPw(''); setAt('') }

  useEffect(() => {
    if (!u) return
    const touch = () => { last.current = Date.now() }
    const id = window.setInterval(() => { if (Date.now() - last.current > IDLE) lock() }, 15_000)
    window.addEventListener('pointerdown', touch)
    window.addEventListener('keydown', touch)
    return () => { clearInterval(id); window.removeEventListener('pointerdown', touch); window.removeEventListener('keydown', touch) }
  }, [u])

  const update = (b: Book) => { setBook(b); if (u) void saveBook(u, b) }
  const create = async () => {
    setErr('')
    if (pw.length < 8) return setErr(t('Kata sandi minimal 8 karakter.', 'The password needs at least 8 characters.'))
    if (pw !== pw2) return setErr(t('Kedua kata sandi tidak sama.', 'The two passwords differ.'))
    setBusy(true)
    const nu = await createBook(pw)
    setBusy(false); setU(nu); setBook({ check: '', students: [] }); setExists(true); setPw(''); setPw2('')
  }
  const unlock = async (raw = localStorage.getItem(STORE) ?? '') => {
    setErr(''); setBusy(true)
    try {
      const r = await openBox(raw, pw)
      setU(r.u); setBook(r.book); setPw(''); last.current = Date.now()
      localStorage.setItem(STORE, raw)
      setExists(true)
    } catch (e) {
      setErr(e instanceof BadPasswordError ? t('Kata sandi salah atau berkas bukan cadangan catatan konseling.', 'Wrong password, or the file is not a counselling notes backup.') : String(e))
    } finally { setBusy(false) }
  }
  const restore = async (f: File) => { if (!pw) return setErr(t('Isi kata sandi cadangan itu dulu, lalu pilih berkasnya.', 'Type that backup\u2019s password first, then pick the file.')); await unlock(await f.text()) }

  if (!u || !book) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-xl border p-5">
        <p className="flex items-center gap-2 font-medium"><Lock className="size-4" />{exists ? t('Buka catatan konseling', 'Open counselling notes') : t('Buat buku catatan terkunci', 'Create a locked notebook')}</p>
        <PasswordInput label={t('Kata sandi', 'Password')} value={pw} onChange={setPw} autoComplete={exists ? 'current-password' : 'new-password'} onEnter={() => void (exists ? unlock() : create())} />
        {!exists && <PasswordInput label={t('Ulangi kata sandi', 'Repeat password')} value={pw2} onChange={setPw2} autoComplete="new-password" onEnter={() => void create()} />}
        {err && <ErrorNote message={err} />}
        <button type="button" disabled={busy} onClick={() => void (exists ? unlock() : create())} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink disabled:opacity-50">{busy ? t('Memproses…', 'Working…') : exists ? t('Buka', 'Open') : t('Buat', 'Create')}</button>
        <label className="flex cursor-pointer items-center justify-center gap-2 text-xs text-muted-foreground"><Upload className="size-3.5" />{exists ? t('Ganti dengan berkas cadangan (catatan di perangkat ini diganti)', 'Replace with a backup file (the notes on this device are replaced)') : t('Pulihkan dari berkas cadangan', 'Restore from a backup file')}<input type="file" accept=".json,application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = '' }} /></label>
        <Note>{t('Catatan dienkripsi (AES-256-GCM, kunci dari kata sandi) dan hanya disimpan di perangkat ini. Kata sandi tidak disimpan di mana pun: bila lupa, catatan tidak bisa dibuka lagi.', 'Notes are encrypted (AES-256-GCM, key from the password) and kept on this device only. The password is stored nowhere: if you forget it, the notes cannot be opened again.')}</Note>
      </div>
    )
  }

  const st = book.students.find((x) => x.id === at)
  const setSt = (patch: Partial<Student>) => st && update({ ...book, students: book.students.map((x) => (x.id === st.id ? { ...x, ...patch } : x)) })
  const setSess = (id: string, patch: Partial<Session>) => st && setSt({ sessions: st.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) })
  const shown = book.students.filter((x) => `${x.name} ${x.kelas}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name))
  const open = (x: Student) => x.sessions.filter((y) => y.status === 'open').length
  const e = escapeHtml
  const dateText = (d: string) => new Date(d + 'T00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  const print = () => st && printHtml(t('Catatan konseling', 'Counselling record'), `<h1>${t('CATATAN KONSELING · RAHASIA', 'COUNSELLING RECORD · CONFIDENTIAL')}</h1><p>${e(st.name)} · ${e(st.kelas)}</p>${[...st.sessions].sort((a, b) => a.date.localeCompare(b.date)).map((x) => `<h2>${dateText(x.date)} · ${e(x.kind)} · ${e(x.area)}${x.status === 'done' ? ` · ${t('selesai', 'closed')}` : ''}</h2><p style="color:#000"><b>${t('Masalah', 'Issue')}:</b> ${e(x.problem)}<br><b>${t('Penanganan', 'What was done')}:</b> ${e(x.action)}<br><b>${t('Tindak lanjut', 'Follow-up')}:</b> ${e(x.follow)}</p>`).join('')}`)
  const backup = () => downloadBlob(new Blob([sealedBackup()], { type: 'application/json' }), `catatan-konseling-terkunci-${todayIso()}.json`)
  const del = (id: string) => { if (sure !== id) { setSure(id); return } setSure(''); update({ ...book, students: book.students.filter((x) => x.id !== id) }); setAt('') }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={lock} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Lock className="size-4" />{t('Kunci sekarang', 'Lock now')}</button>
        <button type="button" onClick={backup} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Unduh cadangan terenkripsi', 'Download encrypted backup')}</button>
        <span className="self-center text-xs text-muted-foreground">{t('Terkunci otomatis setelah 10 menit tidak dipakai.', 'Locks itself after 10 idle minutes.')}</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="space-y-2">
          <input className={inputCls} value={q} placeholder={t('Cari siswa', 'Find a student')} onChange={(x) => setQ(x.target.value)} />
          <button type="button" onClick={() => { const n: Student = { id: rowId(), name: q.trim() || t('Siswa baru', 'New student'), kelas: '', sessions: [] }; update({ ...book, students: [...book.students, n] }); setAt(n.id); setQ('') }} className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg border border-dashed text-sm"><Plus className="size-4" />{t('Tambah siswa', 'Add student')}</button>
          {shown.map((x) => <button key={x.id} type="button" onClick={() => setAt(x.id)} className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${x.id === at ? 'border-brand-2' : ''}`}><span className="min-w-0 flex-1 truncate">{x.name}<span className="ml-1 text-xs text-muted-foreground">{x.kelas}</span></span><span className="text-xs text-muted-foreground">{x.sessions.length}</span>{open(x) > 0 && <span className="rounded bg-amber-500/20 px-1 text-[10px] text-amber-600">{open(x)} {t('terbuka', 'open')}</span>}</button>)}
          {!book.students.length && <p className="text-xs text-muted-foreground">{t('Belum ada siswa.', 'No students yet.')}</p>}
        </div>
        {st ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3"><Field label={t('Nama siswa', 'Student')} numeric={false} value={st.name} onChange={(v) => setSt({ name: v })} /><Field label={t('Kelas', 'Class')} numeric={false} value={st.kelas} onChange={(v) => setSt({ kelas: v })} /></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setSt({ sessions: [{ id: rowId(), date: todayIso(), kind: KINDS[0][0], area: AREAS[0][0], problem: '', action: '', follow: '', status: 'open' }, ...st.sessions] })} className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Sesi baru', 'New session')}</button>
              <button type="button" onClick={print} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak catatan siswa ini', 'Print this record')}</button>
              <button type="button" onClick={() => del(st.id)} onBlur={() => setSure('')} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm text-red-500"><Trash2 className="size-4" />{sure === st.id ? t('Yakin hapus semua catatannya?', 'Delete all their notes?') : t('Hapus siswa', 'Delete student')}</button>
            </div>
            {st.sessions.map((x) => (
              <div key={x.id} className={`space-y-2 rounded-xl border p-3 ${x.status === 'done' ? 'opacity-70' : ''}`}>
                <div className="flex flex-wrap gap-2">
                  <input type="date" className={`${inputCls} w-40 max-w-40`} value={x.date} onChange={(v) => setSess(x.id, { date: v.target.value })} aria-label={t('Tanggal', 'Date')} />
                  <select className={`${inputCls} w-56 max-w-56`} value={x.kind} onChange={(v) => setSess(x.id, { kind: v.target.value })} aria-label={t('Layanan', 'Service')}>{KINDS.map((k) => <option key={k[0]} value={k[0]}>{t(...k)}</option>)}</select>
                  <select className={`${inputCls} w-32 max-w-32`} value={x.area} onChange={(v) => setSess(x.id, { area: v.target.value })} aria-label={t('Bidang', 'Area')}>{AREAS.map((k) => <option key={k[0]} value={k[0]}>{t(...k)}</option>)}</select>
                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={x.status === 'done'} onChange={(v) => setSess(x.id, { status: v.target.checked ? 'done' : 'open' })} />{t('selesai', 'closed')}</label>
                  <button type="button" onClick={() => setSt({ sessions: st.sessions.filter((y) => y.id !== x.id) })} aria-label={t('Hapus sesi', 'Delete session')} className="ml-auto text-muted-foreground"><Trash2 className="size-4" /></button>
                </div>
                {([['problem', t('Masalah / keluhan', 'Issue / concern')], ['action', t('Penanganan & hasil sesi', 'What was done & outcome')], ['follow', t('Rencana tindak lanjut', 'Follow-up plan')]] as const).map(([k, label]) => <textarea key={k} rows={2} className={`${inputCls} h-auto py-2 text-sm`} placeholder={label} aria-label={label} value={x[k]} onChange={(v) => setSess(x.id, { [k]: v.target.value })} />)}
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground">{t('Pilih atau tambah siswa di kiri.', 'Pick or add a student on the left.')}</p>}
      </div>
      <Note>{t('Setiap perubahan langsung dienkripsi dan disimpan di perangkat ini. Unduh cadangan terenkripsi secara berkala; cadangan hanya bisa dibuka dengan kata sandi yang sama. Asas kerahasiaan konseling tetap tanggung jawab konselor.', 'Every change is encrypted and saved on this device at once. Download the encrypted backup now and then; it opens only with the same password. Keeping counselling confidential remains the counsellor\u2019s duty.')}</Note>
    </div>
  )
}
