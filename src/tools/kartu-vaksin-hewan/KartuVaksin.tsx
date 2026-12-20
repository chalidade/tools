import { useState } from 'react'
import { CalendarPlus, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, htmlTable, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { plan, type Pet, type Species } from './vaksin'

interface Data {
  pets: Pet[]
  given: Record<string, Record<string, string>>
  worm: boolean
}

export default function KartuVaksin() {
  const t = useT()
  const [d, setD] = useSaved<Data>('kartu-vaksin-hewan', () => ({ pets: [], given: {}, worm: true }))
  const [sel, setSel] = useState(d.pets[0]?.id ?? '')
  const [form, setForm] = useState({ name: '', species: 'cat' as Species, birth: '', owner: '' })
  const pet = d.pets.find((p) => p.id === sel) ?? d.pets[0]
  const given = pet ? (d.given[pet.id] ?? {}) : {}
  const doses = pet ? plan(pet, given, { worm: d.worm, years: 3 }) : []
  const today = todayIso()
  const next = doses.find((x) => !x.given)
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

  const add = () => {
    if (!form.name.trim() || !form.birth) return
    const p = { id: rowId(), ...form, name: form.name.trim() }
    setD({ ...d, pets: [...d.pets, p] })
    setSel(p.id)
    setForm({ ...form, name: '', birth: '' })
  }
  const setGiven = (key: string, v: string) => {
    if (!pet) return
    const g = { ...given }
    if (v) g[key] = v
    else delete g[key]
    setD({ ...d, given: { ...d.given, [pet.id]: g } })
  }
  const remove = () => {
    if (!pet || !confirm(t(`Hapus ${pet.name}?`, `Remove ${pet.name}?`))) return
    const g = { ...d.given }
    delete g[pet.id]
    setD({ ...d, pets: d.pets.filter((p) => p.id !== pet.id), given: g })
    setSel('')
  }

  const ics = () => {
    if (!pet) return
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
    const ev = doses
      .filter((x) => !x.given && x.due >= today)
      .map((x) => `BEGIN:VEVENT\r\nUID:vaksin-${pet.id}-${x.key}@lab.covatom.com\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${x.due.replace(/-/g, '')}\r\nSUMMARY:${pet.name}: ${x.label}\r\nBEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY\r\nDESCRIPTION:${pet.name}: ${x.label}\r\nEND:VALARM\r\nEND:VEVENT`)
      .join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//vaksin-hewan//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), `vaksin-${pet.name}.ics`)
  }
  const print = () =>
    pet &&
    printHtml(
      `${t('Kartu vaksin', 'Vaccination card')} ${pet.name}`,
      `<h1>${t('Kartu Vaksin', 'Vaccination Card')}: ${escapeHtml(pet.name)}</h1><p>${pet.species === 'cat' ? t('Kucing', 'Cat') : t('Anjing', 'Dog')} · ${t('lahir', 'born')} ${fmtD(pet.birth)}${pet.owner ? ` · ${escapeHtml(pet.owner)}` : ''}</p>` +
        htmlTable([t('Vaksin / obat', 'Vaccine / treatment'), t('Jadwal', 'Due'), t('Diberikan', 'Given'), t('Paraf dokter', 'Vet')], doses.map((x) => [x.label, fmtD(x.due), x.given ? fmtD(x.given) : '', ''])),
    )

  return (
    <div className="space-y-5">
      {d.pets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {d.pets.map((p) => (
            <button key={p.id} type="button" onClick={() => setSel(p.id)} className={`rounded-full border px-3 py-1 text-sm ${pet?.id === p.id ? 'bg-brand-fill text-brand-ink' : ''}`}>{p.species === 'cat' ? '🐱' : '🐶'} {p.name}</button>
          ))}
        </div>
      )}

      {pet && (
        <>
          {next && (
            <div className="rounded-xl border p-4">
              <p className="text-xs text-muted-foreground">{t('Berikutnya', 'Next')}</p>
              <p className="text-xl font-bold">{next.label}</p>
              <p className={`text-sm ${next.due < today ? 'text-red-500' : 'text-muted-foreground'}`}>{fmtD(next.due)}{next.due < today ? t(' · sudah lewat', ' · overdue') : ''}</p>
            </div>
          )}
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-2">{t('Vaksin / obat', 'Vaccine / treatment')}</th><th className="p-2">{t('Jadwal', 'Due')}</th><th className="p-2">{t('Tanggal diberikan', 'Date given')}</th></tr></thead>
              <tbody>
                {doses.map((x) => (
                  <tr key={x.key} className={`border-t ${x.kind === 'worm' ? 'text-muted-foreground' : ''}`}>
                    <td className="p-2">{x.label}</td>
                    <td className={`p-2 tabular-nums ${!x.given && x.due < today ? 'text-red-500' : ''}`}>{fmtD(x.due)}</td>
                    <td className="p-2"><input type="date" className="rounded-lg border bg-background px-2 py-1" value={x.given ?? ''} onChange={(e) => setGiven(x.key, e.target.value)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><CalendarPlus className="size-4" />{t('Pengingat kalender (.ics)', 'Calendar reminders (.ics)')}</button>
            <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><Printer className="size-4" />{t('Cetak kartu', 'Print card')}</button>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.worm} onChange={(e) => setD({ ...d, worm: e.target.checked })} />{t('Sertakan obat cacing', 'Include deworming')}</label>
            <button type="button" onClick={remove} className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-red-500"><Trash2 className="size-4" />{t('Hapus hewan', 'Remove pet')}</button>
          </div>
        </>
      )}

      <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
        <p className="text-sm font-medium sm:col-span-2">{t('Tambah hewan', 'Add a pet')}</p>
        <Field label={t('Nama hewan', 'Pet name')} numeric={false} value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Segmented label={t('Jenis', 'Species')} value={form.species} onChange={(v) => setForm({ ...form, species: v })} options={[{ value: 'cat', label: t('Kucing', 'Cat') }, { value: 'dog', label: t('Anjing', 'Dog') }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal lahir (perkiraan)', 'Date of birth (estimate)')}<input type="date" className={inputCls} value={form.birth} onChange={(e) => setForm({ ...form, birth: e.target.value })} /></label>
        <Field label={t('Pemilik', 'Owner')} numeric={false} value={form.owner} onChange={(v) => setForm({ ...form, owner: v })} />
        <button type="button" onClick={add} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink sm:col-span-2"><Plus className="size-4" />{t('Tambah', 'Add')}</button>
      </div>

      <Note>
        {t(
          'Jadwal dasar mengikuti pedoman vaksinasi WSAVA 2024: vaksin inti mulai 6–8 minggu tiap 3–4 minggu sampai 16 minggu, booster di usia 6–12 bulan, rabies mulai 12 minggu lalu tiap tahun. Jadwal berikutnya menyesuaikan tanggal yang benar-benar diberikan. Ikuti anjuran dokter hewan dan merek vaksinnya.',
          'The base plan follows the WSAVA 2024 vaccination guidelines: core vaccine from 6–8 weeks every 3–4 weeks to 16 weeks, a booster at 6–12 months, rabies from 12 weeks then yearly. Later dates follow the dates actually given. Follow your vet and the vaccine brand.',
        )}
      </Note>
    </div>
  )
}
