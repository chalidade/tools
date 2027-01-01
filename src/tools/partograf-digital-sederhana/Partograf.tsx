import { useRef, useState } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { dec } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'

// A simple WHO-style partograph: cervical dilatation (X) and head descent in
// fifths (O) against time, the alert line at 1 cm/h from the first active-
// phase reading (≥ 4 cm) and the action line 4 h to its right, fetal heart
// rate with the 110–160 band, and contractions per 10 minutes shaded by
// length. Warnings come from those lines. Kept in this browser only.

interface Obs { id: string; at: string; dil: string; fifth: string; djj: string; his: string; dur: '' | 's' | 'm' | 'l'; ket: string; mol: string; td: string; nadi: string }
const blank = (at: string): Obs => ({ id: rowId(), at, dil: '', fifth: '', djj: '', his: '', dur: '', ket: '', mol: '', td: '', nadi: '' })
const nowLocal = () => {
  const d = new Date()
  d.setSeconds(0, 0)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const inp = 'h-9 w-full rounded-lg border bg-background px-2 text-sm'
const HOURS = 16

export default function Partograf() {
  const t = useT()
  const [st, setSt] = useSaved('partograf', () => ({ name: '', gp: '', obs: [] as Obs[] }))
  const [f, setF] = useState<Obs>(() => blank(nowLocal()))
  const svg = useRef<SVGSVGElement>(null)
  const obs = [...st.obs].sort((a, b) => a.at.localeCompare(b.at))
  const t0 = obs.length ? new Date(obs[0].at).getTime() : 0
  const hx = (o: Obs) => (new Date(o.at).getTime() - t0) / 3_600_000
  const dils = obs.filter((o) => o.dil !== '').map((o) => ({ h: hx(o), v: dec(o.dil) }))
  const fifths = obs.filter((o) => o.fifth !== '').map((o) => ({ h: hx(o), v: dec(o.fifth) }))
  const djj = obs.filter((o) => o.djj !== '').map((o) => ({ h: hx(o), v: dec(o.djj) }))
  const active = dils.find((d) => d.v >= 4)
  const alertAt = (h: number) => (active ? active.v + (h - active.h) : NaN)
  const last = dils[dils.length - 1]
  const dt = active && last ? last.h - active.h : 0
  const crossAlert = !!active && dt > 0 && last.v < Math.min(10, active.v + dt) - 0.01
  const crossAction = !!active && dt > 4 && last.v < Math.min(10, active.v + dt - 4) + 0.01
  const warns: string[] = []
  if (crossAlert) warns.push(crossAction ? t('Pembukaan melewati GARIS BERTINDAK: segera evaluasi dan rujuk/tindak sesuai protokol.', 'Dilatation has crossed the ACTION line: assess now and refer/act per protocol.') : t('Pembukaan melewati garis waspada: pertimbangkan rujukan dan awasi lebih ketat.', 'Dilatation has crossed the alert line: consider referral and closer monitoring.'))
  const badDjj = djj.filter((d) => d.v < 110 || d.v > 160)
  if (badDjj.length) warns.push(t(`DJJ di luar 110–160 (${badDjj.map((d) => d.v).join(', ')}/mnt): nilai ulang, posisi miring kiri, cari penyebab.`, `FHR outside 110–160 (${badDjj.map((d) => d.v).join(', ')} bpm): recheck, left lateral, find the cause.`))
  const lastObs = obs[obs.length - 1]
  if (lastObs && ['M', 'D'].includes(lastObs.ket)) warns.push(t('Air ketuban bercampur mekonium / darah: awasi DJJ lebih sering.', 'Meconium / blood-stained liquor: monitor the FHR more often.'))
  if (lastObs && dec(lastObs.mol) >= 3) warns.push(t('Molase 3 (tumpang tindih tidak bisa dipisahkan): curigai disproporsi.', 'Moulding 3 (overlap not reducible): suspect disproportion.'))

  const add = () => {
    if (!f.at) return
    setSt({ ...st, obs: [...st.obs, f] })
    const d = new Date(f.at)
    d.setMinutes(d.getMinutes() + 30)
    setF(blank(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)))
  }
  const L = 54, W = 650, R = 12
  const X = (h: number) => L + (h / HOURS) * (W - L - R)
  // panels: FHR 0..90, contractions 100..150, dilatation 170..430
  const Fy = (v: number) => 10 + ((180 - Math.min(180, Math.max(80, v))) / 100) * 80 // 80–180 bpm band mapped
  const Dy = (v: number) => 430 - (v / 10) * 250
  const H = 460
  const halfHours = Array.from({ length: HOURS * 2 }, (_, i) => i)
  const hisBy = (i: number) => obs.find((o) => o.his !== '' && Math.floor(hx(o) * 2) === i)
  const clock = (h: number) => new Date(t0 + h * 3_600_000).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
  const print = () => printHtml(t('Partograf', 'Partograph'), `<style>svg{width:100%;height:auto;color:#000}</style><h1>${escapeHtml(t('Partograf', 'Partograph'))}</h1><p>${escapeHtml(st.name)} ${escapeHtml(st.gp)}${obs.length ? ` · ${escapeHtml(t('Mulai', 'Start'))} ${escapeHtml(new Date(t0).toLocaleString(locale()))}` : ''}</p>${svg.current?.outerHTML ?? ''}${warns.length ? `<h2>${escapeHtml(t('Perhatian', 'Warnings'))}</h2><ul>${warns.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>` : ''}<h2>${escapeHtml(t('Observasi', 'Observations'))}</h2><table><thead><tr><th>${escapeHtml(t('Jam', 'Time'))}</th><th>${escapeHtml(t('Pemb.', 'Dil.'))}</th><th>${escapeHtml(t('Penurunan', 'Descent'))}</th><th>DJJ</th><th>His/10'</th><th>${escapeHtml(t('Ketuban', 'Liquor'))}</th><th>${escapeHtml(t('Molase', 'Moulding'))}</th><th>TD</th><th>${escapeHtml(t('Nadi', 'Pulse'))}</th></tr></thead><tbody>${obs.map((o) => `<tr><td>${escapeHtml(new Date(o.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }))}</td><td>${escapeHtml(o.dil)}</td><td>${o.fifth ? `${escapeHtml(o.fifth)}/5` : ''}</td><td>${escapeHtml(o.djj)}</td><td>${escapeHtml(o.his)}${o.dur ? ` (${o.dur === 's' ? '<20' : o.dur === 'm' ? '20–40' : '>40'}")` : ''}</td><td>${escapeHtml(o.ket)}</td><td>${escapeHtml(o.mol)}</td><td>${escapeHtml(o.td)}</td><td>${escapeHtml(o.nadi)}</td></tr>`).join('')}</tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <input className="h-10 w-56 rounded-lg border bg-background px-3 text-sm" value={st.name} onChange={(e) => setSt({ ...st, name: e.target.value })} placeholder={t('Nama ibu', 'Mother’s name')} aria-label={t('Nama ibu', 'Mother’s name')} />
        <input className="h-10 w-32 rounded-lg border bg-background px-3 text-sm" value={st.gp} onChange={(e) => setSt({ ...st, gp: e.target.value })} placeholder="G2P1A0" aria-label={t('Paritas', 'Parity')} />
        <button type="button" onClick={() => confirm(t('Hapus semua observasi?', 'Delete all observations?')) && setSt({ ...st, obs: [] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm text-muted-foreground"><Trash2 className="size-4" />{t('Persalinan baru', 'New labour')}</button>
      </div>
      <form className="space-y-2 rounded-xl border p-3" onSubmit={(e) => { e.preventDefault(); add() }}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <label className="col-span-2 space-y-1 text-[11px] font-medium text-muted-foreground sm:col-span-1">{t('Waktu', 'Time')}<input type="datetime-local" className={inp} value={f.at} onChange={(e) => setF({ ...f, at: e.target.value })} /></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('Pembukaan (cm)', 'Dilatation (cm)')}<input className={inp} inputMode="decimal" value={f.dil} onChange={(e) => setF({ ...f, dil: e.target.value })} placeholder="0–10" /></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('Penurunan (per 5)', 'Descent (fifths)')}<select className={inp} value={f.fifth} onChange={(e) => setF({ ...f, fifth: e.target.value })}><option value="">—</option>{[5, 4, 3, 2, 1, 0].map((n) => <option key={n} value={n}>{n}/5</option>)}</select></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('DJJ (/menit)', 'FHR (bpm)')}<input className={inp} inputMode="numeric" value={f.djj} onChange={(e) => setF({ ...f, djj: e.target.value })} placeholder="140" /></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('His per 10 menit', 'Contractions / 10 min')}<div className="flex gap-1"><input className={inp} inputMode="numeric" value={f.his} onChange={(e) => setF({ ...f, his: e.target.value })} placeholder="3" /><select className={inp} value={f.dur} onChange={(e) => setF({ ...f, dur: e.target.value as Obs['dur'] })} aria-label={t('Lama his', 'Duration')}><option value="">{t('lama', 'length')}</option><option value="s">&lt;20″</option><option value="m">20–40″</option><option value="l">&gt;40″</option></select></div></label>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('Ketuban', 'Liquor')}<select className={inp} value={f.ket} onChange={(e) => setF({ ...f, ket: e.target.value })}><option value="">—</option><option value="U">{t('U utuh', 'I intact')}</option><option value="J">{t('J jernih', 'C clear')}</option><option value="M">{t('M mekonium', 'M meconium')}</option><option value="D">{t('D darah', 'B blood')}</option><option value="K">{t('K kering', 'A absent')}</option></select></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('Molase', 'Moulding')}<select className={inp} value={f.mol} onChange={(e) => setF({ ...f, mol: e.target.value })}><option value="">—</option>{[0, 1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">TD<input className={inp} value={f.td} onChange={(e) => setF({ ...f, td: e.target.value })} placeholder="120/80" /></label>
          <label className="space-y-1 text-[11px] font-medium text-muted-foreground">{t('Nadi', 'Pulse')}<input className={inp} inputMode="numeric" value={f.nadi} onChange={(e) => setF({ ...f, nadi: e.target.value })} placeholder="84" /></label>
          <button type="submit" className="mt-auto inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Catat', 'Record')}</button>
        </div>
      </form>
      {warns.map((w) => <p key={w} className="rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm">{w}</p>)}
      <div className="overflow-x-auto rounded-xl border bg-background p-2">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="min-w-[560px]" role="img" aria-label={t('Grafik partograf', 'Partograph chart')} fontFamily="system-ui,sans-serif">
          <rect x={L} y={Fy(160)} width={W - L - R} height={Fy(110) - Fy(160)} fill="#22c55e" opacity={0.12} />
          {[100, 120, 140, 160, 180].map((v) => <g key={v}><line x1={L} x2={W - R} y1={Fy(v)} y2={Fy(v)} stroke="currentColor" strokeOpacity={0.12} /><text x={L - 4} y={Fy(v) + 3} fontSize={9} textAnchor="end" fill="currentColor">{v}</text></g>)}
          <text x={4} y={12} fontSize={9} fill="currentColor">DJJ</text>
          {djj.length > 1 && <polyline points={djj.map((d) => `${X(d.h)},${Fy(d.v)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth={1.2} />}
          {djj.map((d, i) => <circle key={i} cx={X(d.h)} cy={Fy(d.v)} r={2.5} fill={d.v < 110 || d.v > 160 ? '#dc2626' : 'currentColor'} />)}
          <text x={4} y={112} fontSize={9} fill="currentColor">{t('His', 'Contr.')}</text>
          {[1, 2, 3, 4, 5].map((n) => <text key={n} x={L - 4} y={150 - (n - 1) * 10} fontSize={8} textAnchor="end" fill="currentColor">{n}</text>)}
          {halfHours.map((i) => { const o = hisBy(i); const n = o ? Math.min(5, dec(o.his)) : 0; return <g key={i}>{[1, 2, 3, 4, 5].map((k) => <rect key={k} x={X(i / 2) + 0.5} y={152 - k * 10} width={X(0.5) - X(0) - 1} height={9} fill={k <= n ? (o!.dur === 'l' ? 'currentColor' : o!.dur === 'm' ? 'url(#hatch)' : '#9ca3af') : 'none'} stroke="currentColor" strokeOpacity={0.15} />)}</g> })}
          <defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="2" /></pattern></defs>
          {Array.from({ length: 11 }, (_, v) => <g key={v}><line x1={L} x2={W - R} y1={Dy(v)} y2={Dy(v)} stroke="currentColor" strokeOpacity={v === 4 ? 0.35 : 0.12} /><text x={L - 4} y={Dy(v) + 3} fontSize={9} textAnchor="end" fill="currentColor">{v}</text></g>)}
          <text x={4} y={176} fontSize={9} fill="currentColor">cm</text>
          {Array.from({ length: HOURS + 1 }, (_, h) => <g key={h}><line x1={X(h)} x2={X(h)} y1={10} y2={Dy(0)} stroke="currentColor" strokeOpacity={0.08} /><text x={X(h)} y={H - 16} fontSize={9} textAnchor="middle" fill="currentColor">{h}</text>{obs.length > 0 && h % 2 === 0 && <text x={X(h)} y={H - 4} fontSize={8} textAnchor="middle" fill="currentColor" opacity={0.6}>{clock(h)}</text>}</g>)}
          {active && <><line x1={X(active.h)} y1={Dy(active.v)} x2={X(Math.min(HOURS, active.h + 10 - active.v))} y2={Dy(Math.min(10, alertAt(Math.min(HOURS, active.h + 10 - active.v))))} stroke="#d97706" strokeWidth={2} /><text x={X(active.h + 10 - active.v) - 4} y={Dy(10) - 4} fontSize={9} textAnchor="end" fill="#d97706">{t('Waspada', 'Alert')}</text>
            {active.h + 4 < HOURS && <><line x1={X(active.h + 4)} y1={Dy(active.v)} x2={X(Math.min(HOURS, active.h + 14 - active.v))} y2={Dy(Math.min(10, active.v + Math.min(HOURS, active.h + 14 - active.v) - active.h - 4))} stroke="#dc2626" strokeWidth={2} /><text x={X(Math.min(HOURS, active.h + 14 - active.v))} y={Dy(Math.min(10, active.v + Math.min(HOURS, active.h + 14 - active.v) - active.h - 4)) - 4} fontSize={9} textAnchor="end" fill="#dc2626">{t('Bertindak', 'Action')}</text></>}</>}
          {fifths.length > 1 && <polyline points={fifths.map((d) => `${X(d.h)},${Dy(d.v * 2)}`).join(' ')} fill="none" stroke="currentColor" strokeDasharray="3 2" />}
          {fifths.map((d, i) => <circle key={i} cx={X(d.h)} cy={Dy(d.v * 2)} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} />)}
          {dils.length > 1 && <polyline points={dils.map((d) => `${X(d.h)},${Dy(d.v)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth={1.5} />}
          {dils.map((d, i) => <text key={i} x={X(d.h)} y={Dy(d.v) + 4} fontSize={13} fontWeight={700} textAnchor="middle" fill="currentColor">×</text>)}
          <text x={4} y={H - 16} fontSize={9} fill="currentColor">{t('jam', 'h')}</text>
        </svg>
        <p className="px-1 text-[11px] text-muted-foreground">{t('× pembukaan · ○ penurunan kepala (per 5, skala kanan: 5/5 = 10) · his: abu < 20″, arsir 20–40″, hitam > 40″', '× dilatation · ○ head descent (fifths, 5/5 drawn at 10) · contractions: grey < 20″, hatched 20–40″, black > 40″')}</p>
      </div>
      {obs.length > 0 && (
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Jam', 'Time')}</th><th>{t('Pemb.', 'Dil.')}</th><th>{t('Turun', 'Desc.')}</th><th>DJJ</th><th>His</th><th>{t('Ket.', 'Liq.')}</th><th>TD</th><th /></tr></thead>
          <tbody>{obs.map((o) => <tr key={o.id} className="border-t"><td className="py-1">{new Date(o.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}</td><td>{o.dil}</td><td>{o.fifth && `${o.fifth}/5`}</td><td>{o.djj}</td><td>{o.his}</td><td>{o.ket}</td><td>{o.td}</td><td><button type="button" onClick={() => setSt({ ...st, obs: st.obs.filter((x) => x.id !== o.id) })} aria-label={t('Hapus', 'Delete')}><Trash2 className="size-4 text-muted-foreground" /></button></td></tr>)}</tbody></table></div>
      )}
      <button type="button" disabled={!obs.length} onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t('Cetak partograf', 'Print partograph')}</button>
      <p className="text-xs text-muted-foreground">{t('Ini alat bantu gambar, bukan pengganti lembar partograf resmi di rekam medis. Garis waspada mengikuti partograf WHO/APN (fase aktif mulai 4 cm). WHO 2018 memakai fase aktif mulai 5 cm dan Labour Care Guide; ikuti pedoman yang berlaku di fasilitas Anda. Data tersimpan hanya di browser ini.', 'A drawing aid, not a replacement for the official partograph in the record. The alert line follows the WHO/APN partograph (active phase from 4 cm). WHO 2018 uses 5 cm and the Labour Care Guide; follow your facility’s guideline. Data stays only in this browser.')}</p>
      <MedDisclaimer source="WHO. The partograph: the application of the WHO partograph in the management of labour (WHO/FHE/MSM/94.4); Asuhan Persalinan Normal (JNPK-KR, 2017); WHO recommendations: intrapartum care for a positive childbirth experience (2018)." />
    </div>
  )
}
