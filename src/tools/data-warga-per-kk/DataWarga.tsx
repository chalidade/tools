import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, Plus, Trash2, Upload, UserPlus } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { readBackup, saveBackup, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Resident records for an RT, family card (KK) by family card: the head's
// address and each member's NIK, sex, birth date, relation and work. Counts
// of households, people, men/women and age groups update as you type;
// everything stays on the device, with a backup file and an Excel export.

interface Member {
  id: string
  nama: string
  nik: string
  jk: 'L' | 'P'
  lahir: string
  hub: string
  kerja: string
}
interface Kk {
  id: string
  no: string
  alamat: string
  members: Member[]
}

const HUB = ['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Lainnya']
const HUB_EN: Record<string, string> = { 'Kepala Keluarga': 'Head', Istri: 'Wife', Suami: 'Husband', Anak: 'Child', Menantu: 'Child-in-law', Cucu: 'Grandchild', 'Orang Tua': 'Parent', Mertua: 'Parent-in-law', 'Famili Lain': 'Relative', Lainnya: 'Other' }
const GROUPS: { max: number; label: [string, string] }[] = [
  { max: 5, label: ['Balita (0–5)', 'Under 6'] },
  { max: 17, label: ['Anak & remaja (6–17)', '6–17'] },
  { max: 59, label: ['Dewasa (18–59)', '18–59'] },
  { max: 999, label: ['Lansia (60+)', '60+'] },
]

const blankMember = (hub = 'Kepala Keluarga'): Member => ({ id: rowId(), nama: '', nik: '', jk: 'L', lahir: '', hub, kerja: '' })
function age(lahir: string, today = todayIso()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lahir)) return null
  const [y, m, d] = lahir.split('-').map(Number)
  const [ty, tm, td] = today.split('-').map(Number)
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0)
}

export default function DataWarga() {
  const t = useT()
  const [list, setList] = useSaved<Kk[]>('data-warga-per-kk', () => [])
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const people = list.flatMap((k) => k.members.map((m) => ({ k, m })))
  const ages = people.map(({ m }) => age(m.lahir))
  const groups = GROUPS.map((g, i) => ages.filter((a) => a !== null && a <= g.max && (i === 0 || a > GROUPS[i - 1].max)).length)
  const head = (k: Kk) => k.members.find((m) => m.hub === 'Kepala Keluarga') ?? k.members[0]
  const shown = list.filter((k) => !q.trim() || [k.no, k.alamat, ...k.members.flatMap((m) => [m.nama, m.nik])].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  const dupNik = new Set(people.map(({ m }) => m.nik).filter((n, i, a) => n && a.indexOf(n) !== i))

  const updKk = (id: string, patch: Partial<Kk>) => setList(list.map((k) => (k.id === id ? { ...k, ...patch } : k)))
  const updM = (kk: Kk, id: string, patch: Partial<Member>) => updKk(kk.id, { members: kk.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) })
  const addKk = () => {
    const k: Kk = { id: rowId(), no: '', alamat: '', members: [blankMember()] }
    setList([k, ...list])
    setOpen(k.id)
  }
  const exportXlsx = () =>
    saveXlsx(`data-warga-${todayIso()}.xlsx`, [
      { name: t('Warga', 'Residents'), rows: [[t('No. KK', 'Family card no.'), t('Alamat', 'Address'), t('Nama', 'Name'), 'NIK', 'L/P', t('Tanggal lahir', 'Birth date'), t('Umur', 'Age'), t('Hubungan', 'Relation'), t('Pekerjaan', 'Occupation')], ...people.map(({ k, m }) => [k.no, k.alamat, m.nama, m.nik, m.jk, m.lahir, age(m.lahir), m.hub, m.kerja])] },
      { name: t('Rekap', 'Summary'), rows: [[t('Uraian', 'Item'), t('Jumlah', 'Count')], [t('Kepala keluarga (KK)', 'Households'), list.length], [t('Jiwa', 'People'), people.length], [t('Laki-laki', 'Male'), people.filter(({ m }) => m.jk === 'L').length], [t('Perempuan', 'Female'), people.filter(({ m }) => m.jk === 'P').length], ...GROUPS.map((g, i) => [t(g.label[0], g.label[1]), groups[i]])] },
    ])
  const restore = async (f: File) => {
    try {
      setList(await readBackup<Kk[]>('data-warga-per-kk', f))
      setError('')
    } catch {
      setError(t('File cadangan tidak cocok untuk alat ini.', 'This backup file is not for this tool.'))
    }
  }

  return (
    <div className="space-y-5">
      <Stats cols={4}>
        <Stat label="KK" value={String(list.length)} />
        <Stat label={t('Jiwa', 'People')} value={String(people.length)} />
        <Stat label={t('Laki-laki', 'Male')} value={String(people.filter(({ m }) => m.jk === 'L').length)} />
        <Stat label={t('Perempuan', 'Female')} value={String(people.filter(({ m }) => m.jk === 'P').length)} />
      </Stats>
      <div className="flex flex-wrap gap-2 text-xs">
        {GROUPS.map((g, i) => <span key={i} className="rounded-full border px-2.5 py-1">{t(g.label[0], g.label[1])}: <b>{groups[i]}</b></span>)}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <button type="button" onClick={addKk} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Tambah KK', 'Add family')}</button>
        <div className="min-w-48 flex-1"><Field label={t('Cari nama, NIK, No. KK, alamat', 'Search name, NIK, card no., address')} numeric={false} value={q} onChange={setQ} /></div>
        <button type="button" onClick={exportXlsx} disabled={!people.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
        <button type="button" onClick={() => saveBackup('data-warga-per-kk', list)} disabled={!list.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Download className="size-4" />{t('Cadangkan', 'Back up')}</button>
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Upload className="size-4" />{t('Pulihkan', 'Restore')}</button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = '' }} />
      </div>
      {error && <ErrorNote message={error} />}
      {dupNik.size > 0 && <p className="text-sm text-amber-700 dark:text-amber-400">{t(`NIK ganda: ${[...dupNik].join(', ')}`, `Duplicate NIK: ${[...dupNik].join(', ')}`)}</p>}

      <div className="space-y-2">
        {shown.map((k) => {
          const h = head(k)
          return (
            <div key={k.id} className="rounded-xl border">
              <button type="button" onClick={() => setOpen(open === k.id ? null : k.id)} className="flex w-full items-center justify-between gap-2 p-3 text-left text-sm">
                <span><b>{h?.nama || t('(tanpa nama)', '(no name)')}</b> <span className="text-muted-foreground">· {k.alamat || '-'}</span></span>
                <span className="text-xs text-muted-foreground">{t(`${k.members.length} jiwa`, `${k.members.length} people`)}</span>
              </button>
              {open === k.id && (
                <div className="space-y-3 border-t p-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={t('No. KK (16 digit)', 'Family card no. (16 digits)')} numeric={false} value={k.no} onChange={(v) => updKk(k.id, { no: v.replace(/\D/g, '').slice(0, 16) })} />
                    <Field label={t('Alamat / blok / nomor rumah', 'Address / block / house no.')} numeric={false} value={k.alamat} onChange={(v) => updKk(k.id, { alamat: v })} />
                  </div>
                  {k.members.map((m) => (
                    <div key={m.id} className="grid grid-cols-2 gap-2 rounded-lg bg-muted/30 p-2 sm:grid-cols-[1.4fr_1.2fr_4rem_9rem_1fr_1fr_auto]">
                      <input className={inputCls} placeholder={t('Nama', 'Name')} value={m.nama} onChange={(e) => updM(k, m.id, { nama: e.target.value })} aria-label={t('Nama', 'Name')} />
                      <input className={`${inputCls} ${m.nik && m.nik.length !== 16 ? 'border-amber-500' : ''}`} inputMode="numeric" placeholder="NIK" value={m.nik} onChange={(e) => updM(k, m.id, { nik: e.target.value.replace(/\D/g, '').slice(0, 16) })} aria-label="NIK" />
                      <select className={inputCls} value={m.jk} onChange={(e) => updM(k, m.id, { jk: e.target.value as 'L' | 'P' })} aria-label={t('Jenis kelamin', 'Sex')}><option value="L">L</option><option value="P">P</option></select>
                      <input type="date" className={inputCls} value={m.lahir} onChange={(e) => updM(k, m.id, { lahir: e.target.value })} aria-label={t('Tanggal lahir', 'Birth date')} />
                      <select className={inputCls} value={m.hub} onChange={(e) => updM(k, m.id, { hub: e.target.value })} aria-label={t('Hubungan', 'Relation')}>{HUB.map((x) => <option key={x} value={x}>{t(x, HUB_EN[x])}</option>)}</select>
                      <input className={inputCls} placeholder={t('Pekerjaan', 'Occupation')} value={m.kerja} onChange={(e) => updM(k, m.id, { kerja: e.target.value })} aria-label={t('Pekerjaan', 'Occupation')} />
                      <button type="button" onClick={() => updKk(k.id, { members: k.members.filter((x) => x.id !== m.id) })} aria-label={t('Hapus anggota', 'Remove member')} className="justify-self-end text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
                    </div>
                  ))}
                  <div className="flex justify-between">
                    <button type="button" onClick={() => updKk(k.id, { members: [...k.members, blankMember('Anak')] })} className="inline-flex items-center gap-1 text-sm"><UserPlus className="size-4" />{t('Tambah anggota', 'Add member')}</button>
                    <button type="button" onClick={() => setList(list.filter((x) => x.id !== k.id))} className="inline-flex items-center gap-1 text-sm text-red-600"><Trash2 className="size-4" />{t('Hapus KK', 'Delete family')}</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      <Note>{t('Data warga (NIK, tanggal lahir) termasuk data pribadi. Semuanya hanya tersimpan di peramban perangkat ini, tidak dikirim ke mana pun. Simpan file cadangan di tempat aman dan bagikan hanya kepada pengurus yang berwenang.', 'Resident data (NIK, birth dates) is personal data. It stays in this device’s browser and is never sent anywhere. Keep the backup file somewhere safe and share it only with authorised officers.')}</Note>
    </div>
  )
}
