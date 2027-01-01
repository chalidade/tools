import { useRef, useState } from 'react'
import { Download, Plus, Printer, Trash2, Upload } from 'lucide-react'
import { dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, readBackup, saveBackup, todayIso } from '@/lib/ledger'
import { locale, useLang, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { rowId, useSaved } from '@/lib/use-saved'
import { dueFromLmp, parseDay } from '@/tools/hpl/hpl'
import { KEMENKES } from '@/tools/jadwal-imunisasi-anak/schedule'

// A digital mother-and-child health notebook in the spirit of the Buku KIA:
// the mother's pregnancy visits (gestational age worked out from the LMP),
// the child's immunisations against the national schedule and growth
// measurements. Kept in this browser with a JSON backup; print any part.

interface Anc { id: string; date: string; bb: string; td: string; tfu: string; djj: string; lila: string; hb: string; fe: string; note: string }
interface Grow { id: string; date: string; bb: string; pb: string; lk: string; note: string }
interface Kia { ibu: { nama: string; hpht: string; goldar: string; tb: string; bbAwal: string; faskes: string }; anc: Anc[]; anak: { nama: string; lahir: string; jk: 'L' | 'P'; bbLahir: string }; imun: Record<string, string>; grow: Grow[] }
const DAY = 86_400_000
const inp = 'h-9 w-full rounded-lg border bg-background px-2 text-sm'
const lbl = 'space-y-1 text-[11px] font-medium text-muted-foreground'
const blankAnc = (): Anc => ({ id: rowId(), date: todayIso(), bb: '', td: '', tfu: '', djj: '', lila: '', hb: '', fe: '', note: '' })
const blankGrow = (): Grow => ({ id: rowId(), date: todayIso(), bb: '', pb: '', lk: '', note: '' })
const vacKey = (i: number) => `${i}-${KEMENKES[i].vaccine}`

export default function BukuKia() {
  const t = useT()
  const lang = useLang()
  const [k, setK] = useSaved<Kia>('buku-kia', () => ({ ibu: { nama: '', hpht: '', goldar: '', tb: '', bbAwal: '', faskes: '' }, anc: [], anak: { nama: '', lahir: '', jk: 'P', bbLahir: '' }, imun: {}, grow: [] }))
  const [tab, setTab] = useState<'ibu' | 'anak'>('ibu')
  const [a, setA] = useState(blankAnc)
  const [g, setG] = useState(blankGrow)
  const [err, setErr] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const lmp = parseDay(k.ibu.hpht)
  const due = Number.isNaN(lmp) ? NaN : dueFromLmp(lmp)
  const ga = (d: string) => { const x = parseDay(d); if (Number.isNaN(x) || Number.isNaN(lmp)) return ''; const days = Math.round((x - lmp) / DAY); return days < 0 ? '' : `${Math.floor(days / 7)}+${days % 7}` }
  const birth = parseDay(k.anak.lahir)
  const ageOf = (d: string) => { const x = parseDay(d); if (Number.isNaN(x) || Number.isNaN(birth)) return ''; const m = (x - birth) / DAY / 30.4375; return m < 0 ? '' : m < 1 ? t(`${Math.round((x - birth) / DAY)} hari`, `${Math.round((x - birth) / DAY)} days`) : t(`${fmt(m, 1)} bln`, `${fmt(m, 1)} mo`) }
  const day = (ms: number) => new Date(ms).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  const today = parseDay(todayIso())
  const setIbu = (p: Partial<Kia['ibu']>) => setK({ ...k, ibu: { ...k.ibu, ...p } })
  const setAnak = (p: Partial<Kia['anak']>) => setK({ ...k, anak: { ...k.anak, ...p } })
  const restore = async (f: File) => {
    try { setK(await readBackup<Kia>('buku-kia', f)); setErr('') } catch { setErr(t('File ini bukan cadangan Buku KIA.', 'This file is not a KIA book backup.')) }
  }
  const printIbu = () => printHtml(t('Catatan kehamilan', 'Pregnancy record'), `<style>@page{size:A4 landscape}</style><h1>${escapeHtml(t('Catatan Pemeriksaan Kehamilan', 'Antenatal Care Record'))}</h1><p>${escapeHtml(k.ibu.nama)} · HPHT ${escapeHtml(k.ibu.hpht)}${Number.isNaN(due) ? '' : ` · HPL ${escapeHtml(day(due))}`} · ${escapeHtml(t('Gol. darah', 'Blood group'))} ${escapeHtml(k.ibu.goldar)} · TB ${escapeHtml(k.ibu.tb)} cm · ${escapeHtml(k.ibu.faskes)}</p><table><thead><tr><th>${escapeHtml(t('Tanggal', 'Date'))}</th><th>UK</th><th>BB</th><th>TD</th><th>TFU</th><th>DJJ</th><th>LILA</th><th>Hb</th><th>Fe</th><th>${escapeHtml(t('Keluhan / tindakan', 'Complaint / action'))}</th></tr></thead><tbody>${k.anc.map((x) => `<tr><td>${escapeHtml(x.date)}</td><td>${ga(x.date)}</td><td>${escapeHtml(x.bb)}</td><td>${escapeHtml(x.td)}</td><td>${escapeHtml(x.tfu)}</td><td>${escapeHtml(x.djj)}</td><td>${escapeHtml(x.lila)}</td><td>${escapeHtml(x.hb)}</td><td>${escapeHtml(x.fe)}</td><td>${escapeHtml(x.note)}</td></tr>`).join('')}</tbody></table>`)
  const printAnak = () => printHtml(t('Catatan anak', 'Child record'), `<h1>${escapeHtml(t('Catatan Kesehatan Anak', 'Child Health Record'))}</h1><p>${escapeHtml(k.anak.nama)} · ${k.anak.jk === 'L' ? escapeHtml(t('Laki-laki', 'Boy')) : escapeHtml(t('Perempuan', 'Girl'))} · ${escapeHtml(t('Lahir', 'Born'))} ${escapeHtml(k.anak.lahir)} · ${escapeHtml(t('BB lahir', 'Birth weight'))} ${escapeHtml(k.anak.bbLahir)} g</p><h2>${escapeHtml(t('Imunisasi', 'Immunisation'))}</h2><table><thead><tr><th>${escapeHtml(t('Vaksin', 'Vaccine'))}</th><th>${escapeHtml(t('Usia', 'Age'))}</th><th>${escapeHtml(t('Diberikan', 'Given'))}</th></tr></thead><tbody>${KEMENKES.filter((d) => d.ageDays < 2 * 365).map((d, i) => `<tr><td>${escapeHtml(d.vaccine)}</td><td>${escapeHtml(t(...d.age))}</td><td>${escapeHtml(k.imun[vacKey(i)] ?? '')}</td></tr>`).join('')}</tbody></table><h2>${escapeHtml(t('Pertumbuhan', 'Growth'))}</h2><table><thead><tr><th>${escapeHtml(t('Tanggal', 'Date'))}</th><th>${escapeHtml(t('Usia', 'Age'))}</th><th>BB (kg)</th><th>PB/TB (cm)</th><th>LK (cm)</th><th>${escapeHtml(t('Catatan', 'Notes'))}</th></tr></thead><tbody>${k.grow.map((x) => `<tr><td>${escapeHtml(x.date)}</td><td>${escapeHtml(ageOf(x.date))}</td><td>${escapeHtml(x.bb)}</td><td>${escapeHtml(x.pb)}</td><td>${escapeHtml(x.lk)}</td><td>${escapeHtml(x.note)}</td></tr>`).join('')}</tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <Segmented label={t('Bagian', 'Section')} value={tab} onChange={setTab} options={[{ value: 'ibu', label: t('Ibu hamil', 'Mother') }, { value: 'anak', label: t('Anak', 'Child') }]} />
        <div className="flex gap-2">
          <button type="button" onClick={() => void saveBackup('buku-kia', k)} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Cadangkan', 'Back up')}</button>
          <button type="button" onClick={() => file.current?.click()} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Upload className="size-4" />{t('Pulihkan', 'Restore')}</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = '' }} />
        </div>
      </div>
      {err && <p className="text-sm text-red-500">{err}</p>}
      {tab === 'ibu' ? (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            <label className={`${lbl} col-span-2`}>{t('Nama ibu', 'Mother’s name')}<input className={inp} value={k.ibu.nama} onChange={(e) => setIbu({ nama: e.target.value })} /></label>
            <label className={lbl}>HPHT<input type="date" className={inp} value={k.ibu.hpht} onChange={(e) => setIbu({ hpht: e.target.value })} /></label>
            <label className={lbl}>{t('Gol. darah', 'Blood group')}<input className={inp} value={k.ibu.goldar} onChange={(e) => setIbu({ goldar: e.target.value })} placeholder="O+" /></label>
            <label className={lbl}>{t('Tinggi (cm)', 'Height (cm)')}<input className={inp} inputMode="decimal" value={k.ibu.tb} onChange={(e) => setIbu({ tb: e.target.value })} /></label>
            <label className={lbl}>{t('BB awal (kg)', 'Weight before (kg)')}<input className={inp} inputMode="decimal" value={k.ibu.bbAwal} onChange={(e) => setIbu({ bbAwal: e.target.value })} /></label>
            <label className={`${lbl} col-span-2 sm:col-span-3`}>{t('Puskesmas / bidan / RS', 'Clinic / midwife / hospital')}<input className={inp} value={k.ibu.faskes} onChange={(e) => setIbu({ faskes: e.target.value })} /></label>
          </div>
          {!Number.isNaN(due) && <div className="rounded-xl border p-3 text-sm">HPL <b>{day(due)}</b> · {t('Usia kehamilan hari ini', 'Gestational age today')} <b>{ga(todayIso())}</b> {t('minggu', 'weeks')} · {t(`ANC tercatat ${k.anc.length} dari minimal 6 kali`, `${k.anc.length} of at least 6 visits logged`)}</div>}
          <form className="space-y-2 rounded-xl border p-3" onSubmit={(e) => { e.preventDefault(); setK({ ...k, anc: [...k.anc, a].sort((x, y) => x.date.localeCompare(y.date)) }); setA(blankAnc()) }}>
            <p className="text-sm font-medium">{t('Kunjungan pemeriksaan kehamilan', 'Antenatal visit')} {a.date && ga(a.date) && <span className="text-muted-foreground">· UK {ga(a.date)}</span>}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
              <label className={`${lbl} col-span-3 sm:col-span-2`}>{t('Tanggal', 'Date')}<input type="date" className={inp} value={a.date} onChange={(e) => setA({ ...a, date: e.target.value })} /></label>
              {([['bb', 'BB kg', 'Wt kg'], ['td', 'TD', 'BP'], ['tfu', 'TFU cm', 'SFH cm'], ['djj', 'DJJ', 'FHR'], ['lila', 'LILA cm', 'MUAC cm'], ['hb', 'Hb', 'Hb'], ['fe', 'Tab. Fe', 'Iron tabs']] as const).map(([f, l, le]) => <label key={f} className={lbl}>{t(l, le)}<input className={inp} value={a[f]} onChange={(e) => setA({ ...a, [f]: e.target.value })} /></label>)}
            </div>
            <div className="flex gap-2"><input className={inp} value={a.note} onChange={(e) => setA({ ...a, note: e.target.value })} placeholder={t('Keluhan, tindakan, nasihat, tanggal kembali', 'Complaints, action, advice, next visit')} aria-label={t('Catatan', 'Notes')} /><button type="submit" className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Simpan', 'Save')}</button></div>
            {dec(a.lila) > 0 && dec(a.lila) < 23.5 && <p className="text-xs text-red-500">{t('LILA < 23,5 cm: risiko kurang energi kronik (KEK).', 'MUAC < 23.5 cm: chronic energy deficiency risk.')}</p>}
            {dec(a.hb) > 0 && dec(a.hb) < 11 && <p className="text-xs text-red-500">{t('Hb < 11 g/dL: anemia pada kehamilan.', 'Hb < 11 g/dL: anaemia in pregnancy.')}</p>}
            {/^\d+\/\d+$/.test(a.td) && (Number(a.td.split('/')[0]) >= 140 || Number(a.td.split('/')[1]) >= 90) && <p className="text-xs text-red-500">{t('TD ≥ 140/90: periksa protein urin, waspadai preeklampsia.', 'BP ≥ 140/90: check urine protein, watch for pre-eclampsia.')}</p>}
          </form>
          {k.anc.length > 0 && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Tanggal', 'Date')}</th><th>UK</th><th>BB</th><th>TD</th><th>TFU</th><th>DJJ</th><th>LILA</th><th>Hb</th><th>{t('Catatan', 'Notes')}</th><th /></tr></thead><tbody>{k.anc.map((x) => <tr key={x.id} className="border-t"><td className="py-1 whitespace-nowrap">{day(parseDay(x.date))}</td><td>{ga(x.date)}</td><td>{x.bb}</td><td>{x.td}</td><td>{x.tfu}</td><td>{x.djj}</td><td>{x.lila}</td><td>{x.hb}</td><td className="text-xs">{x.note}</td><td><button type="button" onClick={() => setK({ ...k, anc: k.anc.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')}><Trash2 className="size-4 text-muted-foreground" /></button></td></tr>)}</tbody></table></div>}
          <button type="button" onClick={printIbu} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><Printer className="size-4" />{t('Cetak catatan kehamilan', 'Print pregnancy record')}</button>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <label className={`${lbl} col-span-2`}>{t('Nama anak', 'Child’s name')}<input className={inp} value={k.anak.nama} onChange={(e) => setAnak({ nama: e.target.value })} /></label>
            <label className={lbl}>{t('Tanggal lahir', 'Date of birth')}<input type="date" className={inp} value={k.anak.lahir} onChange={(e) => setAnak({ lahir: e.target.value })} /></label>
            <label className={lbl}>{t('Jenis kelamin', 'Sex')}<select className={inp} value={k.anak.jk} onChange={(e) => setAnak({ jk: e.target.value as 'L' | 'P' })}><option value="P">{t('Perempuan', 'Girl')}</option><option value="L">{t('Laki-laki', 'Boy')}</option></select></label>
            <label className={lbl}>{t('BB lahir (g)', 'Birth weight (g)')}<input className={inp} inputMode="numeric" value={k.anak.bbLahir} onChange={(e) => setAnak({ bbLahir: e.target.value })} /></label>
          </div>
          <section className="space-y-1.5">
            <p className="text-sm font-medium">{t('Imunisasi (jadwal nasional)', 'Immunisations (national schedule)')}</p>
            <div className="grid gap-1.5 sm:grid-cols-2">{KEMENKES.map((d, i) => ({ d, i })).filter(({ d }) => d.ageDays < 2 * 365).map(({ d, i }) => {
              const key = vacKey(i)
              const given = k.imun[key]
              const dueAt = Number.isNaN(birth) ? NaN : birth + d.ageDays * DAY
              const late = !given && !Number.isNaN(dueAt) && dueAt < today - 30 * DAY
              return <label key={key} className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-xs ${given ? 'border-emerald-500/40 bg-emerald-500/10' : late ? 'border-red-500/40' : ''}`}><input type="checkbox" className="size-4 accent-[var(--brand-2)]" checked={!!given} onChange={(e) => { const im = { ...k.imun }; if (e.target.checked) im[key] = todayIso(); else delete im[key]; setK({ ...k, imun: im }) }} /><span className="flex-1"><b>{d.vaccine}</b> <span className="text-muted-foreground">{t(...d.age)}{!Number.isNaN(dueAt) && ` · ${day(dueAt)}`}</span></span>{given && <input type="date" className="rounded border bg-background px-1 text-xs" value={given} onChange={(e) => setK({ ...k, imun: { ...k.imun, [key]: e.target.value } })} aria-label={t('Tanggal diberikan', 'Date given')} />}</label>
            })}</div>
          </section>
          <form className="space-y-2 rounded-xl border p-3" onSubmit={(e) => { e.preventDefault(); setK({ ...k, grow: [...k.grow, g].sort((x, y) => x.date.localeCompare(y.date)) }); setG(blankGrow()) }}>
            <p className="text-sm font-medium">{t('Penimbangan & pengukuran', 'Weighing & measuring')} {ageOf(g.date) && <span className="text-muted-foreground">· {ageOf(g.date)}</span>}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-[9rem_1fr_1fr_1fr_2fr_auto]">
              <input type="date" className={inp} value={g.date} onChange={(e) => setG({ ...g, date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
              <input className={inp} inputMode="decimal" value={g.bb} onChange={(e) => setG({ ...g, bb: e.target.value })} placeholder="BB kg" aria-label={t('Berat kg', 'Weight kg')} />
              <input className={inp} inputMode="decimal" value={g.pb} onChange={(e) => setG({ ...g, pb: e.target.value })} placeholder={t('PB/TB cm', 'Length cm')} aria-label={t('Panjang cm', 'Length cm')} />
              <input className={inp} inputMode="decimal" value={g.lk} onChange={(e) => setG({ ...g, lk: e.target.value })} placeholder={t('LK cm', 'HC cm')} aria-label={t('Lingkar kepala cm', 'Head circumference cm')} />
              <input className={inp} value={g.note} onChange={(e) => setG({ ...g, note: e.target.value })} placeholder={t('Perkembangan, vitamin A, ASI…', 'Milestones, vitamin A, breastfeeding…')} aria-label={t('Catatan', 'Notes')} />
              <button type="submit" className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Simpan', 'Save')}</button>
            </div>
          </form>
          {k.grow.length > 0 && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Tanggal', 'Date')}</th><th>{t('Usia', 'Age')}</th><th>BB</th><th>PB/TB</th><th>LK</th><th>{t('Catatan', 'Notes')}</th><th /></tr></thead><tbody>{k.grow.map((x) => <tr key={x.id} className="border-t"><td className="py-1 whitespace-nowrap">{day(parseDay(x.date))}</td><td>{ageOf(x.date)}</td><td>{x.bb}</td><td>{x.pb}</td><td>{x.lk}</td><td className="text-xs">{x.note}</td><td><button type="button" onClick={() => setK({ ...k, grow: k.grow.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')}><Trash2 className="size-4 text-muted-foreground" /></button></td></tr>)}</tbody></table></div>}
          <p className="text-xs text-muted-foreground">{t('Untuk menilai status gizi (BB/U, TB/U, BB/TB) dengan standar WHO, masukkan ukuran ke ', 'To judge growth (weight-for-age, length-for-age, weight-for-length) against WHO standards, enter the measurements in ')}<a className="text-brand-2 underline" href={pageUrl('kurva-tumbuh', lang)}>{t('Kurva Tumbuh', 'Growth Chart')}</a>.</p>
          <button type="button" onClick={printAnak} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><Printer className="size-4" />{t('Cetak catatan anak', 'Print child record')}</button>
        </>
      )}
      <p className="text-xs text-muted-foreground">{t('Catatan pribadi keluarga atau bidan; tidak menggantikan Buku KIA resmi dari Kemenkes. Tersimpan hanya di browser ini, jadi buat cadangan secara berkala.', 'A personal record for the family or midwife; it does not replace the official KIA book. Stored only in this browser, so back it up now and then.')}</p>
      <MedDisclaimer source="Buku Kesehatan Ibu dan Anak (Kemenkes RI, edisi 2024); jadwal imunisasi nasional Kemenkes; batas LILA 23,5 cm, Hb 11 g/dL dan TD 140/90 sesuai pelayanan antenatal terpadu." />
    </div>
  )
}
