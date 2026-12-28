import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { tr, useT } from '@/lib/i18n'
import { escapeHtml, printHtml, saveXlsx, todayIso, type Cell } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { CONTROLS, LEVEL_COLOR, LIKELIHOOD, SEVERITY, level, levelName, type ControlKey, type RiskRow } from './risk'

interface State {
  kind: 'hiradc' | 'jsa'
  job: string
  place: string
  by: string
  date: string
  rows: RiskRow[]
}

const emptyControls = (): Record<ControlKey, string> => ({ elim: '', subst: '', eng: '', admin: '', ppe: '' })
const newRow = (): RiskRow => ({ id: rowId(), step: '', hazard: '', consequence: '', l: 3, s: 3, controls: emptyControls(), l2: 2, s2: 3, pic: '' })
const blank = (): State => ({
  kind: 'jsa',
  job: tr('Pemasangan rangka atap baja ringan', 'Installing light steel roof trusses'),
  place: '',
  by: '',
  date: todayIso(),
  rows: [
    { ...newRow(), step: tr('Naik ke atap', 'Climb to the roof'), hazard: tr('Bekerja di ketinggian', 'Working at height'), consequence: tr('Jatuh, patah tulang', 'Fall, broken bones'), l: 3, s: 5, controls: { ...emptyControls(), eng: tr('Perancah dan tangga terikat', 'Scaffold and tied ladder'), admin: tr('Izin kerja ketinggian, pengawas', 'Work-at-height permit, supervisor'), ppe: tr('Full body harness dengan lanyard, helm', 'Full body harness with lanyard, helmet') }, l2: 1, s2: 5 },
    { ...newRow(), step: tr('Memotong baja ringan', 'Cut the steel'), hazard: tr('Gerinda potong', 'Angle grinder'), consequence: tr('Luka sayat, serpihan ke mata', 'Cuts, debris in the eyes'), l: 3, s: 3, controls: { ...emptyControls(), eng: tr('Pelindung mata gerinda terpasang', 'Grinder guard fitted'), ppe: tr('Kacamata, sarung tangan, penutup telinga', 'Goggles, gloves, ear muffs') }, l2: 2, s2: 2 },
  ],
})

function Score({ l, s }: { l: number; s: number }) {
  const v = l * s
  const lv = level(v)
  return (
    <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-black" style={{ background: LEVEL_COLOR[lv] }}>
      {v} {levelName(lv)}
    </span>
  )
}

function Pick({ label, value, options, onChange }: { label: string; value: number; options: string[]; onChange: (v: number) => void }) {
  return (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className={inputCls + ' text-sm'}>
        {options.map((o, i) => (
          <option key={i} value={i + 1}>
            {o}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function Hiradc() {
  const t = useT()
  const [d, setD] = useSaved<State>('hiradc-jsa-builder', blank)
  const set = (id: string, p: Partial<RiskRow>) => setD({ ...d, rows: d.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const L = LIKELIHOOD()
  const S = SEVERITY()
  const C = CONTROLS()
  const title = d.kind === 'jsa' ? `JSA — ${d.job}` : `HIRADC — ${d.job}`
  const head = [t('No', 'No'), d.kind === 'jsa' ? t('Langkah kerja', 'Job step') : t('Aktivitas', 'Activity'), t('Bahaya', 'Hazard'), t('Risiko/akibat', 'Consequence'), 'L', 'S', t('Risiko awal', 'Initial risk'), t('Pengendalian', 'Controls'), 'L', 'S', t('Risiko sisa', 'Residual risk'), 'PIC']
  const ctrlText = (r: RiskRow) => C.filter(([k]) => r.controls[k].trim()).map(([k, n]) => `${n}: ${r.controls[k].trim()}`)
  const rows: Cell[][] = d.rows.map((r, i) => [i + 1, r.step, r.hazard, r.consequence, r.l, r.s, `${r.l * r.s} ${levelName(level(r.l * r.s))}`, ctrlText(r).join('\n'), r.l2, r.s2, `${r.l2 * r.s2} ${levelName(level(r.l2 * r.s2))}`, r.pic])
  const info = [d.place && `${t('Lokasi', 'Location')}: ${d.place}`, d.by && `${t('Disusun oleh', 'Prepared by')}: ${d.by}`, `${t('Tanggal', 'Date')}: ${d.date}`].filter(Boolean) as string[]

  const print = () => {
    const cell = (v: Cell) => escapeHtml(String(v ?? '')).replace(/\n/g, '<br>')
    const badge = (l: number, s: number) => `<span style="background:${LEVEL_COLOR[level(l * s)]};padding:1px 4px;border-radius:3px;font-weight:600">${l * s} ${escapeHtml(levelName(level(l * s)))}</span>`
    const body = d.rows
      .map((r, i) => `<tr><td>${i + 1}</td><td>${cell(r.step)}</td><td>${cell(r.hazard)}</td><td>${cell(r.consequence)}</td><td>${r.l}</td><td>${r.s}</td><td>${badge(r.l, r.s)}</td><td>${cell(ctrlText(r).join('\n'))}</td><td>${r.l2}</td><td>${r.s2}</td><td>${badge(r.l2, r.s2)}</td><td>${cell(r.pic)}</td></tr>`)
      .join('')
    printHtml(title, `<style>@page{size:A4 landscape}td{vertical-align:top;font-size:10px}span{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style><h1>${escapeHtml(title)}</h1>${info.map((x) => `<p>${escapeHtml(x)}</p>`).join('')}<table><thead><tr>${head.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table><p style="margin-top:10px">${escapeHtml(t('Matriks 5×5: 1–4 Rendah, 5–9 Sedang, 10–16 Tinggi, 20–25 Ekstrem.', '5×5 matrix: 1–4 Low, 5–9 Medium, 10–16 High, 20–25 Extreme.'))}</p>`)
  }

  return (
    <div className="space-y-6">
      <Segmented label={t('Formulir', 'Form')} value={d.kind} onChange={(v) => setD({ ...d, kind: v })} options={[{ value: 'jsa', label: t('JSA (analisis keselamatan kerja)', 'JSA (job safety analysis)') }, { value: 'hiradc', label: 'HIRADC / IBPR' }]} />
      <div className="grid gap-3 sm:grid-cols-4">
        <Field numeric={false} className="sm:col-span-2" label={d.kind === 'jsa' ? t('Pekerjaan', 'Job') : t('Area / proses', 'Area / process')} value={d.job} onChange={(v) => setD({ ...d, job: v })} />
        <Field numeric={false} label={t('Lokasi', 'Location')} value={d.place} onChange={(v) => setD({ ...d, place: v })} />
        <Field numeric={false} label={t('Disusun oleh', 'Prepared by')} value={d.by} onChange={(v) => setD({ ...d, by: v })} />
      </div>

      {d.rows.map((r, i) => (
        <section key={r.id} className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">
              {i + 1}. {r.step || t('Langkah baru', 'New step')}
            </h3>
            <button type="button" onClick={() => setD({ ...d, rows: d.rows.filter((x) => x.id !== r.id) })} className="rounded-lg p-1 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
              <Trash2 className="size-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field numeric={false} label={d.kind === 'jsa' ? t('Langkah kerja', 'Job step') : t('Aktivitas', 'Activity')} value={r.step} onChange={(v) => set(r.id, { step: v })} />
            <Field numeric={false} label={t('Bahaya', 'Hazard')} value={r.hazard} onChange={(v) => set(r.id, { hazard: v })} />
            <Field numeric={false} label={t('Risiko / akibat', 'Consequence')} value={r.consequence} onChange={(v) => set(r.id, { consequence: v })} />
          </div>
          <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Pick label={t('Kemungkinan (L)', 'Likelihood (L)')} value={r.l} options={L} onChange={(v) => set(r.id, { l: v })} />
            <Pick label={t('Keparahan (S)', 'Severity (S)')} value={r.s} options={S} onChange={(v) => set(r.id, { s: v })} />
            <div className="pb-2">
              <Score l={r.l} s={r.s} />
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-5">
            {C.map(([k, n]) => (
              <Field key={k} numeric={false} label={n} value={r.controls[k]} onChange={(v) => set(r.id, { controls: { ...r.controls, [k]: v } })} />
            ))}
          </div>
          <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto_1fr]">
            <Pick label={t('L setelah kendali', 'L after controls')} value={r.l2} options={L} onChange={(v) => set(r.id, { l2: v })} />
            <Pick label={t('S setelah kendali', 'S after controls')} value={r.s2} options={S} onChange={(v) => set(r.id, { s2: v })} />
            <div className="pb-2">
              <Score l={r.l2} s={r.s2} />
            </div>
            <Field numeric={false} label={t('Penanggung jawab', 'Responsible')} value={r.pic} onChange={(v) => set(r.id, { pic: v })} />
          </div>
        </section>
      ))}
      <button type="button" onClick={() => setD({ ...d, rows: [...d.rows, newRow()] })} className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
        <Plus className="size-4" /> {d.kind === 'jsa' ? t('Langkah kerja', 'Job step') : t('Bahaya', 'Hazard')}
      </button>

      <div className="overflow-x-auto">
        <table className="text-center text-xs">
          <caption className="pb-1 text-left text-xs text-muted-foreground">{t('Matriks risiko (L × S)', 'Risk matrix (L × S)')}</caption>
          <tbody>
            {[5, 4, 3, 2, 1].map((l) => (
              <tr key={l}>
                <th className="pr-2 font-medium text-muted-foreground">L{l}</th>
                {[1, 2, 3, 4, 5].map((s) => (
                  <td key={s} className="size-9 border border-background font-semibold text-black" style={{ background: LEVEL_COLOR[level(l * s)] }}>
                    {l * s}
                    {d.rows.some((r) => r.l === l && r.s === s) ? '•' : ''}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th />
              {[1, 2, 3, 4, 5].map((s) => (
                <th key={s} className="font-medium text-muted-foreground">
                  S{s}
                </th>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void saveXlsx(`${d.kind}-${d.date}.xlsx`, [{ name: d.kind.toUpperCase(), rows: [[title], ...info.map((x) => [x]), [], head, ...rows] }])} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <FileSpreadsheet className="size-4" /> Excel
        </button>
        <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted">
          <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
        </button>
      </div>
      <Note>
        {t(
          'Tersimpan di perangkat ini. Matriks 5×5 dan hierarki pengendalian (eliminasi → substitusi → rekayasa → administrasi → APD) sesuai praktik ISO 45001 dan PP 50/2012 (SMK3). Sesuaikan kriteria L dan S dengan prosedur perusahaanmu.',
          'Saved on this device. 5×5 matrix and hierarchy of controls (elimination → substitution → engineering → administrative → PPE) as in ISO 45001 practice. Adjust the L and S criteria to your company procedure.',
        )}
      </Note>
    </div>
  )
}
