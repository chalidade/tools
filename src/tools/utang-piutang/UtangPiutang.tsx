import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Camera, FileSpreadsheet, MessageCircle, Plus, Trash2 } from 'lucide-react'
import { BackupBar } from '@/components/tool/BackupBar'
import { Segmented } from '@/components/tool/Segmented'
import { Field, inputCls, num, rp } from '@/components/tool/Form'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { locale, useLang, useT } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'
import { cn } from '@/lib/utils'
import { buildWhatsApp, internationalPhone } from '@/tools/qr/payload'
import { balance, deletePerson, listPeople, newId, savePerson, templates, totals, type Entry, type Person, type Side } from './debts'

const TOOL = 'utang-piutang'
const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

async function shrinkPhoto(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', 0.75))
}

export default function UtangPiutang() {
  const t = useT()
  const [people, setPeople] = useState<Person[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [side, setSide] = useState<'all' | Side>('all')
  const reload = () => listPeople().then(setPeople)
  useEffect(() => {
    void reload()
  }, [])

  const today = todayIso()
  const sum = totals(people, today)
  const person = people.find((p) => p.id === open)

  async function update(p: Person) {
    setPeople((ps) => ps.map((x) => (x.id === p.id ? p : x)))
    await savePerson(p)
  }

  async function exportXlsx() {
    await saveXlsx('utang-piutang.xlsx', [
      {
        name: t('Ringkasan', 'Summary'),
        rows: [[t('Nama', 'Name'), t('Jenis', 'Type'), t('Dipinjam', 'Lent'), t('Dibayar', 'Paid'), t('Sisa', 'Left'), t('Jatuh tempo', 'Due')], ...people.map((p) => {
          const b = balance(p)
          return [p.name, p.side === 'piutang' ? t('Piutang (dia berutang)', 'They owe me') : t('Utang (saya berutang)', 'I owe'), b.lent, b.paid, b.left, p.due || null]
        })],
        money: [2, 3, 4],
      },
      {
        name: t('Riwayat', 'All entries'),
        rows: [[t('Nama', 'Name'), t('Tanggal', 'Date'), t('Jenis', 'Type'), t('Jumlah', 'Amount'), t('Catatan', 'Note')], ...people.flatMap((p) => p.entries.map((e) => [p.name, e.date, e.type === 'pinjam' ? t('Pinjam', 'Borrowed') : t('Bayar', 'Paid'), e.amount, e.note]))],
        money: [3],
      },
    ])
  }

  if (person) return <Detail person={person} onBack={() => setOpen(null)} onChange={update} onDelete={async () => {
    if (!window.confirm(t(`Hapus ${person.name} beserta riwayatnya?`, `Delete ${person.name} and their history?`))) return
    await deletePerson(person.id)
    setOpen(null)
    await reload()
  }} />

  const list = people
    .filter((p) => side === 'all' || p.side === side)
    .sort((a, b) => balance(b).left - balance(a).left || a.name.localeCompare(b.name))

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border bg-muted/40 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">{t('Piutang (orang berutang ke saya)', 'Owed to me')}</p>
          <p className="text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{rp(sum.piutang)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('Utang saya', 'I owe')}</p>
          <p className="text-2xl font-semibold tabular-nums text-red-600 dark:text-red-400">{rp(sum.utang)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('Lewat jatuh tempo', 'Overdue')}</p>
          <p className="text-2xl font-semibold tabular-nums">{sum.overdue}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label={t('Tampilkan', 'Show')}
          value={side}
          onChange={setSide}
          options={[
            { value: 'all', label: t('Semua', 'All') },
            { value: 'piutang', label: t('Piutang', 'Owed to me') },
            { value: 'utang', label: t('Utang', 'I owe') },
          ]}
        />
        <button type="button" onClick={() => setAdding(true)} className="ml-auto inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" /> {t('Catat pinjaman', 'New loan')}
        </button>
      </div>

      {adding && (
        <NewPerson
          onCancel={() => setAdding(false)}
          onSave={async (p) => {
            await savePerson(p)
            setAdding(false)
            await reload()
          }}
        />
      )}

      <ul className="divide-y rounded-xl border">
        {list.map((p) => {
          const b = balance(p)
          const overdue = b.left > 0 && p.due && p.due < today
          return (
            <li key={p.id}>
              <button type="button" onClick={() => setOpen(p.id)} className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-muted/50">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className={cn('text-xs', overdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-muted-foreground')}>
                    {p.side === 'piutang' ? t('Berutang ke saya', 'Owes me') : t('Saya berutang', 'I owe them')}
                    {p.due && b.left > 0 ? ` · ${overdue ? t('lewat tempo', 'overdue') : t('tempo', 'due')} ${day(p.due)}` : ''}
                    {b.left === 0 && b.lent > 0 ? ` · ${t('lunas', 'paid off')}` : ''}
                  </p>
                </div>
                <span className={cn('font-semibold tabular-nums', p.side === 'piutang' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400', b.left === 0 && 'text-muted-foreground')}>{rp(b.left)}</span>
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li className="p-4 text-sm text-muted-foreground">{t('Belum ada catatan.', 'Nothing recorded yet.')}</li>}
      </ul>

      <button type="button" onClick={() => void exportXlsx()} disabled={!people.length} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50">
        <FileSpreadsheet className="size-4" /> Excel
      </button>
      <BackupBar
        tool={TOOL}
        hasData={people.length > 0}
        getData={() => people}
        onRestore={async (d: Person[]) => {
          for (const p of people) await deletePerson(p.id)
          for (const p of d) await savePerson(p)
          await reload()
        }}
      />
      <p className="text-xs text-muted-foreground">{t('Data dan foto bukti hanya tersimpan di browser ini.', 'Entries and proof photos stay in this browser only.')}</p>
    </div>
  )
}

function NewPerson({ onCancel, onSave }: { onCancel: () => void; onSave: (p: Person) => void }) {
  const t = useT()
  const [side, setSide] = useState<Side>('piutang')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayIso())
  const [due, setDue] = useState('')
  const [note, setNote] = useState('')
  const ok = name.trim() && num(amount) > 0
  return (
    <form
      className="space-y-4 rounded-xl border p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ok) return
        onSave({ id: newId(), createdAt: Date.now(), name: name.trim(), phone: phone.trim(), side, due, entries: [{ id: newId(), date, type: 'pinjam', amount: num(amount), note: note.trim() }] })
      }}
    >
      <Segmented
        label={t('Siapa berutang?', 'Who owes?')}
        value={side}
        onChange={setSide}
        options={[
          { value: 'piutang', label: t('Dia berutang ke saya', 'They owe me') },
          { value: 'utang', label: t('Saya berutang ke dia', 'I owe them') },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('Nama', 'Name')} value={name} onChange={setName} numeric={false} />
        <Field label={t('No. WhatsApp (opsional)', 'WhatsApp number (optional)')} value={phone} onChange={setPhone} type="tel" placeholder="0812…" />
        <Field label={t('Jumlah (Rp)', 'Amount (Rp)')} value={amount} onChange={setAmount} placeholder="500.000" />
        <Field label={t('Tanggal pinjam', 'Date')} type="date" value={date} onChange={setDate} />
        <Field label={t('Jatuh tempo (opsional)', 'Due date (optional)')} type="date" value={due} onChange={setDue} />
        <Field label={t('Catatan', 'Note')} value={note} onChange={setNote} numeric={false} />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={!ok} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          {t('Simpan', 'Save')}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">
          {t('Batal', 'Cancel')}
        </button>
      </div>
    </form>
  )
}

function Detail({ person, onBack, onChange, onDelete }: { person: Person; onBack: () => void; onChange: (p: Person) => void; onDelete: () => void }) {
  const t = useT()
  const b = balance(person)
  const [type, setType] = useState<Entry['type']>('bayar')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayIso())
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState<Blob | undefined>()
  const [tpl, setTpl] = useState(0)
  const en = useLang() === 'en'
  const tpls = templates(person, en, en && PACKAGED)
  const [msg, setMsg] = useState(tpls[0]?.[1] ?? '')
  const [viewing, setViewing] = useState<Blob | null>(null)
  const viewUrl = useMemo(() => (viewing ? URL.createObjectURL(viewing) : ''), [viewing])
  useEffect(
    () => () => {
      if (viewUrl) URL.revokeObjectURL(viewUrl)
    },
    [viewUrl],
  )
  const phoneOk = internationalPhone(person.phone).length >= 8

  function add() {
    if (!(num(amount) > 0)) return
    onChange({ ...person, entries: [...person.entries, { id: newId(), date, type, amount: num(amount), note: note.trim(), photo }] })
    setAmount('')
    setNote('')
    setPhoto(undefined)
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {t('Semua orang', 'Everyone')}
      </button>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold">{person.name}</h3>
          <p className="text-sm text-muted-foreground">{person.side === 'piutang' ? t('Berutang ke saya', 'Owes me') : t('Saya berutang ke dia', 'I owe them')}</p>
        </div>
        <Field label={t('Jatuh tempo', 'Due date')} type="date" value={person.due} onChange={(due) => onChange({ ...person, due })} className="w-44" />
        <Field label={t('No. WhatsApp', 'WhatsApp no.')} type="tel" value={person.phone} onChange={(phone) => onChange({ ...person, phone })} className="w-44" />
      </div>

      <div className="grid gap-3 rounded-xl border bg-muted/40 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">{t('Dipinjam', 'Borrowed')}</p>
          <p className="text-xl font-semibold tabular-nums">{rp(b.lent)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('Sudah dibayar', 'Paid back')}</p>
          <p className="text-xl font-semibold tabular-nums">{rp(b.paid)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('Sisa', 'Left')}</p>
          <p className="text-xl font-semibold tabular-nums">{b.left === 0 ? t('Lunas ✓', 'Paid off ✓') : rp(b.left)}</p>
          {b.lent > 0 && <div className="mt-1 h-1.5 rounded bg-muted"><div className="h-1.5 rounded bg-emerald-500" style={{ width: `${Math.min(100, (b.paid / b.lent) * 100)}%` }} /></div>}
        </div>
      </div>

      <section className="space-y-3 rounded-xl border p-4">
        <h4 className="text-sm font-semibold">{t('Tambah catatan', 'Add an entry')}</h4>
        <Segmented
          label=""
          value={type}
          onChange={setType}
          options={[
            { value: 'bayar', label: t('Bayar / cicil', 'Payment') },
            { value: 'pinjam', label: t('Pinjam lagi', 'More borrowed') },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t('Jumlah (Rp)', 'Amount (Rp)')} value={amount} onChange={setAmount} />
          <Field label={t('Tanggal', 'Date')} type="date" value={date} onChange={setDate} />
          <Field label={t('Catatan', 'Note')} value={note} onChange={setNote} numeric={false} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
            <Camera className="size-4" /> {photo ? t('Foto bukti ✓', 'Proof photo ✓') : t('Foto bukti transfer', 'Proof photo')}
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && void shrinkPhoto(e.target.files[0]).then(setPhoto)} />
          </label>
          <button type="button" onClick={add} disabled={!(num(amount) > 0)} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {t('Simpan', 'Save')}
          </button>
        </div>
      </section>

      {b.left > 0 && (
        <section className="space-y-3 rounded-xl border p-4">
          <h4 className="text-sm font-semibold">{person.side === 'piutang' ? t('Tagih lewat WhatsApp', 'Remind on WhatsApp') : t('Kabari lewat WhatsApp', 'Message on WhatsApp')}</h4>
          <div className="flex flex-wrap gap-1">
            {tpls.map(([label, text], i) => (
              <button
                type="button"
                key={label}
                onClick={() => {
                  setTpl(i)
                  setMsg(text)
                }}
                className={cn('rounded-full border px-3 py-1 text-xs', tpl === i && 'bg-muted font-medium')}
              >
                {label}
              </button>
            ))}
          </div>
          <textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} className={inputCls} />
          {phoneOk ? (
            <a href={buildWhatsApp({ to: person.phone, subject: '', body: msg })} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-medium text-white">
              <MessageCircle className="size-4" /> {t('Buka WhatsApp', 'Open WhatsApp')}
            </a>
          ) : (
            <p className="text-xs text-muted-foreground">{t('Isi nomor WhatsApp di atas untuk mengirim.', 'Add a WhatsApp number above to send.')}</p>
          )}
        </section>
      )}

      <section className="space-y-2">
        <h4 className="text-sm font-semibold">{t('Riwayat', 'History')}</h4>
        <ul className="divide-y rounded-xl border">
          {person.entries
            .slice()
            .sort((a, z) => z.date.localeCompare(a.date))
            .map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="w-28 text-xs text-muted-foreground">{day(e.date)}</span>
                <span className="flex-1 truncate">
                  {e.type === 'pinjam' ? t('Pinjam', 'Borrowed') : t('Bayar', 'Paid')}
                  {e.note ? ` · ${e.note}` : ''}
                </span>
                {e.photo && (
                  <button type="button" onClick={() => setViewing(e.photo!)} className="text-xs text-primary underline">
                    {t('bukti', 'proof')}
                  </button>
                )}
                <span className={cn('font-medium tabular-nums', e.type === 'bayar' && 'text-emerald-600 dark:text-emerald-400')}>
                  {e.type === 'bayar' ? '−' : '+'}
                  {rp(e.amount)}
                </span>
                <button
                  type="button"
                  aria-label={t('Hapus', 'Delete')}
                  onClick={() => window.confirm(t('Hapus catatan ini?', 'Delete this entry?')) && onChange({ ...person, entries: person.entries.filter((x) => x.id !== e.id) })}
                  className="rounded p-1 text-muted-foreground hover:bg-muted"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
        </ul>
      </section>
      {viewUrl && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setViewing(null)}>
          <img src={viewUrl} alt={t('Bukti', 'Proof')} className="max-h-full max-w-full rounded" />
        </div>
      )}
      <button type="button" onClick={onDelete} className="text-sm text-red-600 underline">
        {t('Hapus orang ini', 'Delete this person')}
      </button>
    </div>
  )
}
