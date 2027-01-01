import { Plus, Printer, Trash2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'

// Shift handover notes in the SBAR shape (Situation, Background, Assessment,
// Recommendation), one card per patient, kept only in this browser so the
// next shift's notes can start from the last ones. Copy as text for a chat
// group or print one sheet for the whole ward.

interface Pt { id: string; bed: string; name: string; dx: string; s: string; b: string; a: string; r: string; td: string; n: string; rr: string; suhu: string; spo2: string; gcs: string; pending: string }
interface State { ward: string; shift: string; from: string; to: string; pts: Pt[] }
const blankPt = (): Pt => ({ id: rowId(), bed: '', name: '', dx: '', s: '', b: '', a: '', r: '', td: '', n: '', rr: '', suhu: '', spo2: '', gcs: '', pending: '' })
const SHIFTS: [string, string][] = [['Pagi', 'Morning'], ['Siang', 'Afternoon'], ['Malam', 'Night']]
const inp = 'h-9 w-full rounded-lg border bg-background px-2 text-sm'
const area = 'min-h-16 w-full rounded-lg border bg-background p-2 text-sm'

export default function Sbar() {
  const t = useT()
  const [st, setSt] = useSaved<State>('sbar-operan', () => ({ ward: '', shift: 'Pagi', from: '', to: '', pts: [blankPt()] }))
  const set = (p: Partial<State>) => setSt({ ...st, ...p })
  const up = (id: string, p: Partial<Pt>) => set({ pts: st.pts.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const vitals = (p: Pt) => [p.td && `TD ${p.td}`, p.n && `N ${p.n}`, p.rr && `RR ${p.rr}`, p.suhu && `S ${p.suhu}°C`, p.spo2 && `SpO₂ ${p.spo2}%`, p.gcs && `GCS ${p.gcs}`].filter(Boolean).join(', ')
  const shiftName = t(...(SHIFTS.find((s) => s[0] === st.shift) ?? SHIFTS[0]))
  const date = new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const text = [
    `${t('OPERAN', 'HANDOVER')} ${st.ward} · ${shiftName} · ${date}`,
    st.from || st.to ? `${t('Dari', 'From')}: ${st.from} → ${t('Ke', 'To')}: ${st.to}` : '',
    ...st.pts.filter((p) => p.name || p.bed).map((p) => [
      `\n🛏 ${p.bed} ${p.name}${p.dx ? ` (${p.dx})` : ''}`,
      `S: ${p.s}`, `B: ${p.b}`, `A: ${p.a}${vitals(p) ? `\n   ${vitals(p)}` : ''}`, `R: ${p.r}`, p.pending ? `⏳ ${p.pending}` : '',
    ].filter(Boolean).join('\n')),
  ].filter(Boolean).join('\n')
  const print = () => printHtml(t('Operan SBAR', 'SBAR handover'), `<style>.c{border:1px solid #bbb;border-radius:6px;padding:8px;margin:0 0 8px;break-inside:avoid}.c b{display:inline-block;width:18px}.c p{margin:2px 0;color:#000;white-space:pre-wrap}.sig{display:flex;gap:40px;margin-top:30px}.sig div{flex:1;border-top:1px solid #000;padding-top:4px}</style><h1>${escapeHtml(t('Catatan Serah Terima Pasien (SBAR)', 'Patient Handover Notes (SBAR)'))}</h1><p>${escapeHtml(st.ward)} · ${escapeHtml(shiftName)} · ${escapeHtml(date)}</p>${st.pts.filter((p) => p.name || p.bed).map((p) => `<div class="c"><p><strong>${escapeHtml(p.bed)} ${escapeHtml(p.name)}</strong> ${escapeHtml(p.dx)}</p><p><b>S</b>${escapeHtml(p.s)}</p><p><b>B</b>${escapeHtml(p.b)}</p><p><b>A</b>${escapeHtml(p.a)} ${escapeHtml(vitals(p))}</p><p><b>R</b>${escapeHtml(p.r)}</p>${p.pending ? `<p>⏳ ${escapeHtml(p.pending)}</p>` : ''}</div>`).join('')}<div class="sig"><div>${escapeHtml(t('Yang menyerahkan', 'Handed over by'))}: ${escapeHtml(st.from)}</div><div>${escapeHtml(t('Yang menerima', 'Received by'))}: ${escapeHtml(st.to)}</div></div>`)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Ruangan', 'Ward')}<input className={inp} value={st.ward} onChange={(e) => set({ ward: e.target.value })} placeholder={t('Mawar / ICU', 'Ward 3 / ICU')} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Dinas', 'Shift')}<select className={inp} value={st.shift} onChange={(e) => set({ shift: e.target.value })}>{SHIFTS.map((s) => <option key={s[0]} value={s[0]}>{t(...s)}</option>)}</select></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Perawat yang menyerahkan', 'Handing over')}<input className={inp} value={st.from} onChange={(e) => set({ from: e.target.value })} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Perawat yang menerima', 'Receiving')}<input className={inp} value={st.to} onChange={(e) => set({ to: e.target.value })} /></label>
      </div>
      {st.pts.map((p, i) => (
        <div key={p.id} className="space-y-2 rounded-xl border p-3">
          <div className="flex gap-2">
            <input className={`${inp} w-20`} value={p.bed} onChange={(e) => up(p.id, { bed: e.target.value })} placeholder={t('Bed', 'Bed')} aria-label={t('Nomor bed', 'Bed number')} />
            <input className={inp} value={p.name} onChange={(e) => up(p.id, { name: e.target.value })} placeholder={t(`Pasien ${i + 1} (inisial/nama, umur)`, `Patient ${i + 1} (initials/name, age)`)} aria-label={t('Nama pasien', 'Patient name')} />
            <input className={inp} value={p.dx} onChange={(e) => up(p.id, { dx: e.target.value })} placeholder={t('Diagnosis', 'Diagnosis')} aria-label={t('Diagnosis', 'Diagnosis')} />
            <button type="button" onClick={() => set({ pts: st.pts.filter((x) => x.id !== p.id) })} className="shrink-0 rounded-lg border px-2" aria-label={t('Hapus pasien', 'Remove patient')}><Trash2 className="size-4" /></button>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {([['s', 'S — Situation', 'Keluhan/kondisi saat ini, alasan perhatian', 'Current complaint/condition, why it matters'], ['b', 'B — Background', 'Riwayat, hari rawat ke-, tindakan, alergi, terapi', 'History, day of stay, procedures, allergies, therapy'], ['a', 'A — Assessment', 'Hasil pengkajian, masalah keperawatan, lab/penunjang', 'Assessment findings, nursing problems, labs'], ['r', 'R — Recommendation', 'Yang perlu dilanjutkan/diawasi shift berikut', 'What the next shift should continue/watch']] as const).map(([k, lab, ph, phe]) => (
              <label key={k} className="space-y-1 text-xs font-medium text-muted-foreground">{lab}<textarea className={area} value={p[k]} onChange={(e) => up(p.id, { [k]: e.target.value })} placeholder={t(ph, phe)} /></label>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {([['td', 'TD', 'BP', '120/80'], ['n', 'Nadi', 'HR', '88'], ['rr', 'RR', 'RR', '20'], ['suhu', 'Suhu °C', 'Temp °C', '36,8'], ['spo2', 'SpO₂ %', 'SpO₂ %', '98'], ['gcs', 'GCS', 'GCS', 'E4V5M6']] as const).map(([k, l, le, ph]) => (
              <label key={k} className="space-y-1 text-[11px] font-medium text-muted-foreground">{t(l, le)}<input className={inp} value={p[k]} onChange={(e) => up(p.id, { [k]: e.target.value })} placeholder={ph} /></label>
            ))}
          </div>
          <input className={inp} value={p.pending} onChange={(e) => up(p.id, { pending: e.target.value })} placeholder={t('Tertunda: lab belum keluar, obat jam 14.00, rencana operasi…', 'Pending: labs awaited, 2 pm medication, planned surgery…')} aria-label={t('Tindakan tertunda', 'Pending tasks')} />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => set({ pts: [...st.pts, blankPt()] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah pasien', 'Add patient')}</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak lembar operan', 'Print handover sheet')}</button>
        <CopyButton text={text} label={t('Salin teks', 'Copy text')} variant="outline" />
        <button type="button" onClick={() => confirm(t('Kosongkan semua catatan?', 'Clear all notes?')) && set({ pts: [blankPt()] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm text-muted-foreground"><Trash2 className="size-4" />{t('Kosongkan', 'Clear')}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t('Catatan tersimpan hanya di browser perangkat ini. Di komputer bersama, kosongkan setelah operan; pakai inisial bila perlu menjaga kerahasiaan pasien.', 'Notes stay only in this browser. On a shared computer clear them after handover; use initials to protect patient privacy.')}</p>
    </div>
  )
}
