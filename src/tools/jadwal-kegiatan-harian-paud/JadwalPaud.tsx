import { ArrowDown, ArrowUp, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Visual daily routine for a PAUD class: each activity with a time, a big
// picture (emoji) and a short label → a colourful A4 poster (vertical list
// or a grid of cards) to stick on the wall, and the current activity
// highlighted on screen.

interface Act { id: string; time: string; emoji: string; label: string }
interface S { title: string; layout: 'list' | 'cards'; acts: Act[] }
const PICS = ['👋', '🙏', '🧘', '🎵', '📚', '✏️', '🎨', '🧩', '🧱', '🏃', '🛝', '🧼', '🍎', '🍱', '😴', '🚽', '🌳', '💬', '🎒', '🏠', '⚽', '🎭', '🔤', '🔢']
const COLORS = ['#fde68a', '#bfdbfe', '#bbf7d0', '#fecaca', '#ddd6fe', '#fbcfe8', '#a5f3fc', '#fed7aa']
const mins = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return (h || 0) * 60 + (m || 0) }

export default function JadwalPaud() {
  const t = useT()
  const [s, setS] = useSaved<S>('jadwal-kegiatan-harian-paud', () => ({ title: 'Kegiatan Kita Hari Ini', layout: 'cards', acts: [
    ['07:30', '👋', 'Datang & salam'], ['07:45', '🙏', 'Berdoa'], ['08:00', '🏃', 'Senam & main di luar'], ['08:30', '💬', 'Lingkaran pagi'], ['09:00', '🎨', 'Kegiatan inti'], ['09:45', '🧼', 'Cuci tangan'], ['10:00', '🍱', 'Makan bekal'], ['10:20', '🧩', 'Main bebas'], ['10:50', '📚', 'Cerita'], ['11:00', '🎒', 'Pulang'],
  ].map(([time, emoji, label]) => ({ id: rowId(), time, emoji, label })) }))
  const now = new Date().getHours() * 60 + new Date().getMinutes()
  const curIdx = s.acts.reduce((a, x, i) => (mins(x.time) <= now ? i : a), -1)
  const upd = (id: string, k: keyof Act, v: string) => setS({ ...s, acts: s.acts.map((a) => (a.id === id ? { ...a, [k]: v } : a)) })
  const move = (i: number, d: number) => { const a = [...s.acts]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setS({ ...s, acts: a }) }
  const print = () => {
    const e = escapeHtml
    const body = s.layout === 'cards'
      ? `<div style="display:grid;grid-template-columns:repeat(${s.acts.length > 9 ? 4 : 3},1fr);gap:4mm">${s.acts.map((a, i) => `<div style="background:${COLORS[i % COLORS.length]};border-radius:6mm;padding:4mm;text-align:center;break-inside:avoid"><div style="font-size:15px;font-weight:700">${e(a.time)}</div><div style="font-size:64px;line-height:1.2">${a.emoji}</div><div style="font-size:18px;font-weight:800;color:#000">${e(a.label)}</div></div>`).join('')}</div>`
      : `<div>${s.acts.map((a, i) => `<div style="display:flex;align-items:center;gap:6mm;background:${COLORS[i % COLORS.length]};border-radius:4mm;padding:2mm 5mm;margin-bottom:2.5mm;break-inside:avoid"><div style="font-size:18px;font-weight:700;width:22mm">${e(a.time)}</div><div style="font-size:40px">${a.emoji}</div><div style="font-size:22px;font-weight:800;color:#000">${e(a.label)}</div></div>`).join('')}</div>`
    printHtml(s.title, `<h1 style="text-align:center;font-size:30px;margin-bottom:6mm">${e(s.title)}</h1>${body}`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1"><Field label={t('Judul poster', 'Poster title')} numeric={false} value={s.title} onChange={(v) => setS({ ...s, title: v })} /></div>
        <Segmented label={t('Tata letak', 'Layout')} value={s.layout} options={[{ value: 'cards', label: t('kartu', 'cards') }, { value: 'list', label: t('daftar', 'list') }]} onChange={(v) => setS({ ...s, layout: v as S['layout'] })} />
      </div>
      <div className="space-y-2">
        {s.acts.map((a, i) => (
          <div key={a.id} className={`flex flex-wrap items-center gap-2 rounded-lg border p-2 sm:flex-nowrap ${i === curIdx ? 'border-brand-2' : ''}`} style={{ background: `${COLORS[i % COLORS.length]}22` }}>
            <input type="time" className={`${inputCls} w-28 max-w-28`} value={a.time} onChange={(e) => upd(a.id, 'time', e.target.value)} aria-label={t('Jam', 'Time')} />
            <select className={`${inputCls} w-20 max-w-20 text-xl`} value={a.emoji} onChange={(e) => upd(a.id, 'emoji', e.target.value)} aria-label={t('Gambar', 'Picture')}>{(PICS.includes(a.emoji) ? PICS : [a.emoji, ...PICS]).map((p) => <option key={p} value={p}>{p}</option>)}</select>
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={a.label} onChange={(e) => upd(a.id, 'label', e.target.value)} aria-label={t('Kegiatan', 'Activity')} />
            {i === curIdx && <span className="rounded-full bg-brand-fill px-2 py-0.5 text-xs font-medium text-brand-ink">{t('sekarang', 'now')}</span>}
            <button type="button" onClick={() => move(i, -1)} aria-label={t('Naik', 'Up')} className="text-muted-foreground"><ArrowUp className="size-4" /></button>
            <button type="button" onClick={() => move(i, 1)} aria-label={t('Turun', 'Down')} className="text-muted-foreground"><ArrowDown className="size-4" /></button>
            <button type="button" onClick={() => setS({ ...s, acts: s.acts.filter((x) => x.id !== a.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setS({ ...s, acts: [...s.acts, { id: rowId(), time: s.acts[s.acts.length - 1]?.time ?? '08:00', emoji: '⭐', label: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah kegiatan', 'Add activity')}</button>
      <div className="grid grid-cols-3 gap-2 rounded-lg bg-white p-3 sm:grid-cols-5">
        {s.acts.map((a, i) => <div key={a.id} className={`rounded-xl p-2 text-center text-black ${i === curIdx ? 'ring-4 ring-black' : ''}`} style={{ background: COLORS[i % COLORS.length] }}><p className="text-xs font-bold">{a.time}</p><p className="text-4xl">{a.emoji}</p><p className="text-sm font-extrabold">{a.label}</p></div>)}
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak poster A4', 'Print A4 poster')}</button>
      <Note>{t('Jadwal bergambar membantu anak tahu apa yang terjadi berikutnya dan memudahkan transisi. Tempel sejajar mata anak dan tunjuk kegiatan yang sedang berjalan. Jadwal tersimpan di perangkat ini.', 'A picture schedule helps children know what comes next and eases transitions. Put it at the children’s eye level and point to the current activity. The schedule is saved on this device.')}</Note>
    </div>
  )
}
