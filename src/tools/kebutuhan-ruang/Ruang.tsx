import { Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT, useLang } from '@/lib/i18n'

// Space programme for a house: household size and wishes → a list of rooms
// with a count and a working area each (our own rules of thumb, editable),
// net area, circulation and walls on top, gross floor area, and the
// minimum of 9 m² per person used for simple healthy houses.

interface Room { id: string; name: string; en: string; n: string; area: string }
interface S { adults: string; kids: string; elders: string; cars: string; guest: boolean; office: boolean; prayer: boolean; circ: string; rooms: Room[] }

function suggest(s: Pick<S, 'adults' | 'kids' | 'elders' | 'cars' | 'guest' | 'office' | 'prayer'>): Room[] {
  const a = Math.max(1, Math.round(num(s.adults))), k = Math.max(0, Math.round(num(s.kids))), e = Math.max(0, Math.round(num(s.elders)))
  const people = a + k + e
  const kidRooms = Math.ceil(k / 2)
  const beds = 1 + kidRooms + (a > 2 ? Math.ceil((a - 2) / 2) : 0) + e + (s.guest ? 1 : 0)
  const r = (name: string, en: string, n: number, area: number): Room => ({ id: rowId(), name, en, n: String(n), area: String(area) })
  const out = [
    r('Kamar tidur utama', 'Main bedroom', 1, 12),
    kidRooms && r('Kamar tidur anak', 'Children’s bedroom', kidRooms, 9),
    a > 2 && r('Kamar tidur dewasa lain', 'Other adult bedroom', Math.ceil((a - 2) / 2), 9),
    e && r('Kamar orang tua (dekat KM)', 'Elder’s bedroom (near a bathroom)', e, 10.5),
    s.guest && r('Kamar tamu', 'Guest room', 1, 9),
    r('Ruang tamu', 'Living room', 1, Math.max(9, people * 2)),
    r('Ruang keluarga', 'Family room', 1, Math.max(9, people * 2.5)),
    r('Ruang makan', 'Dining', 1, Math.max(6, people * 1.8)),
    r('Dapur', 'Kitchen', 1, people > 4 ? 9 : 6),
    r('Kamar mandi/WC', 'Bathroom/WC', Math.max(1, Math.ceil(beds / 2.5)), 3.5),
    r('Cuci & jemur', 'Laundry & drying', 1, 6),
    s.prayer && r('Musala', 'Prayer room', 1, 4),
    s.office && r('Ruang kerja', 'Home office', 1, 9),
    r('Gudang', 'Storage', 1, 3),
    num(s.cars) > 0 && r('Carport/garasi', 'Carport/garage', Math.round(num(s.cars)), 15),
  ]
  return out.filter(Boolean) as Room[]
}

export default function Ruang() {
  const t = useT()
  const lang = useLang()
  const init = { adults: '2', kids: '2', elders: '0', cars: '1', guest: false, office: false, prayer: true }
  const [s, setS] = useSaved<S>('kebutuhan-ruang', () => ({ ...init, circ: '25', rooms: suggest(init) }))
  const patch = (p: Partial<S>) => {
    const next = { ...s, ...p }
    setS({ ...next, rooms: suggest(next) })
  }
  const people = Math.round(num(s.adults)) + Math.round(num(s.kids)) + Math.round(num(s.elders))
  const isCar = (r: Room) => r.en.startsWith('Carport')
  const net = s.rooms.filter((r) => !isCar(r)).reduce((a, r) => a + num(r.n) * num(r.area), 0)
  const car = s.rooms.filter(isCar).reduce((a, r) => a + num(r.n) * num(r.area), 0)
  const circ = (net * num(s.circ)) / 100
  const gross = net + circ
  const minHealthy = people * 9
  const label = (r: Room) => (lang === 'en' && r.en ? r.en : r.name)
  const upd = (id: string, p: Partial<Room>) => setS({ ...s, rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const print = () =>
    printHtml(t('Program ruang', 'Space programme'), `<h1>${t('Program Kebutuhan Ruang', 'Space Programme')}</h1><p>${t(`Penghuni ${people} orang`, `${people} occupants`)}</p><table><thead><tr><th>${t('Ruang', 'Room')}</th><th class="n">${t('Jumlah', 'Count')}</th><th class="n">m²/${t('ruang', 'room')}</th><th class="n">${t('Total m²', 'Total m²')}</th></tr></thead><tbody>${s.rooms.map((r) => `<tr><td>${escapeHtml(label(r))}</td><td class="n">${escapeHtml(r.n)}</td><td class="n">${fmt(num(r.area), 1)}</td><td class="n">${fmt(num(r.n) * num(r.area), 1)}</td></tr>`).join('')}<tr><td colspan="3">${t('Luas bersih (tanpa carport)', 'Net area (excl. carport)')}</td><td class="n">${fmt(net, 1)}</td></tr><tr><td colspan="3">${t(`Sirkulasi & dinding ${s.circ}%`, `Circulation & walls ${s.circ}%`)}</td><td class="n">${fmt(circ, 1)}</td></tr><tr><td colspan="3"><b>${t('Luas bangunan', 'Gross floor area')}</b></td><td class="n"><b>${fmt(gross, 1)}</b></td></tr><tr><td colspan="3">Carport</td><td class="n">${fmt(car, 1)}</td></tr></tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Dewasa', 'Adults')} value={s.adults} onChange={(v) => patch({ adults: v })} />
        <Field label={t('Anak', 'Children')} value={s.kids} onChange={(v) => patch({ kids: v })} />
        <Field label={t('Lansia', 'Elderly')} value={s.elders} onChange={(v) => patch({ elders: v })} />
        <Field label={t('Mobil', 'Cars')} value={s.cars} onChange={(v) => patch({ cars: v })} />
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        {([['guest', 'Kamar tamu', 'Guest room'], ['office', 'Ruang kerja', 'Home office'], ['prayer', 'Musala', 'Prayer room']] as const).map(([k, id, en]) => (
          <label key={k} className="inline-flex items-center gap-2"><input type="checkbox" checked={s[k]} onChange={(e) => patch({ [k]: e.target.checked })} />{t(id, en)}</label>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Ruang', 'Room')}</th><th className="text-right">{t('Jumlah', 'Count')}</th><th className="text-right">{t('m² per ruang', 'm² each')}</th><th className="text-right">{t('Ukuran contoh', 'Example size')}</th><th className="text-right">{t('Total', 'Total')}</th><th /></tr></thead>
          <tbody className="divide-y tabular-nums">
            {s.rooms.map((r) => {
              const a = num(r.area)
              const w = Math.round(Math.sqrt(a / 1.33) * 2) / 2
              return (
                <tr key={r.id}>
                  <td className="py-1 pr-2"><input className={`${inputCls} h-8 py-1`} value={label(r)} onChange={(e) => upd(r.id, lang === 'en' ? { en: e.target.value } : { name: e.target.value })} aria-label={t('Ruang', 'Room')} /></td>
                  <td className="pr-2"><input className={`${inputCls} h-8 w-16 py-1 text-right`} inputMode="numeric" value={r.n} onChange={(e) => upd(r.id, { n: e.target.value })} aria-label={t('Jumlah', 'Count')} /></td>
                  <td className="pr-2"><input className={`${inputCls} h-8 w-20 py-1 text-right`} inputMode="decimal" value={r.area} onChange={(e) => upd(r.id, { area: e.target.value })} aria-label="m²" /></td>
                  <td className="pr-2 text-right text-muted-foreground">{w > 0 ? `${fmt(w, 1)} × ${fmt(a / w, 1)} m` : ''}</td>
                  <td className="text-right">{fmt(num(r.n) * a, 1)} m²</td>
                  <td className="pl-2"><button type="button" onClick={() => setS({ ...s, rooms: s.rooms.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <button type="button" onClick={() => setS({ ...s, rooms: [...s.rooms, { id: rowId(), name: '', en: '', n: '1', area: '9' }] })} className="inline-flex items-center gap-1"><Plus className="size-4" />{t('Tambah ruang', 'Add room')}</button>
        <button type="button" onClick={() => patch({})} className="inline-flex items-center gap-1 text-muted-foreground"><RotateCcw className="size-4" />{t('Susun ulang dari data penghuni', 'Rebuild from household')}</button>
      </div>
      <div className="max-w-xs"><Field label={t('Sirkulasi & dinding (%)', 'Circulation & walls (%)')} value={s.circ} onChange={(v) => setS({ ...s, circ: v })} hint={t('rumah tinggal umumnya 20–30%', 'houses usually 20–30%')} /></div>
      <Stats cols={4}>
        <Stat label={t('Luas bersih ruang', 'Net room area')} value={`${fmt(net, 1)} m²`} />
        <Stat label={t('Luas bangunan', 'Gross floor area')} value={`${fmt(gross, 1)} m²`} tone="good" sub={t(`+ carport ${fmt(car, 0)} m²`, `+ carport ${fmt(car, 0)} m²`)} />
        <Stat label={t('Per penghuni', 'Per occupant')} value={people ? `${fmt(gross / people, 1)} m²` : '–'} tone={people ? (gross >= minHealthy ? 'good' : 'bad') : undefined} sub={t(`batas rumah sehat ${fmt(minHealthy, 0)} m² (9 m²/orang)`, `healthy-house minimum ${fmt(minHealthy, 0)} m² (9 m²/person)`)} />
        <Stat label={t('Tanah bila 1 lantai, KDB 60%', 'Land if 1 storey, 60% coverage')} value={`${fmt((gross + car) / 0.6, 0)} m²`} sub={t(`2 lantai: ${fmt((gross / 2 + car) / 0.6, 0)} m²`, `2 storeys: ${fmt((gross / 2 + car) / 0.6, 0)} m²`)} />
      </Stats>
      <div className="flex gap-2"><button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak program ruang', 'Print programme')}</button></div>
      <Note>{t('Luas per ruang adalah titik awal yang nyaman untuk rumah tinggal, bukan standar resmi: ubah sesuai perabot dan kebiasaan penghuni. Angka 9 m² per orang adalah kebutuhan minimum rumah sederhana sehat dari pedoman Kementerian PU.', 'The area per room is a comfortable starting point for a house, not an official standard: adjust it to the furniture and the household’s habits. 9 m² per person is the minimum for a simple healthy house in the Indonesian public works guideline.')}</Note>
    </div>
  )
}
