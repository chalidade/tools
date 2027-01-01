import { useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'

// Pressure-injury risk with the Braden scale's six areas, described here
// in our own short words (the original descriptors are copyrighted), with
// the usual risk bands and prevention steps for each band. Nothing saved.

type P = [string, string]
const AREAS: { id: string; name: P; opts: P[] }[] = [
  { id: 'sensori', name: ['Persepsi sensori', 'Sensory perception'], opts: [['Tidak merespons nyeri sama sekali', 'No response to pain at all'], ['Hanya merespons nyeri, tidak bisa mengungkapkan', 'Responds to pain only, cannot say so'], ['Bisa mengungkapkan sebagian, ada area kurang peka', 'Can say some discomfort; some areas less sensitive'], ['Merespons dan mengungkapkan dengan baik', 'Responds and tells normally']] },
  { id: 'lembap', name: ['Kelembapan kulit', 'Skin moisture'], opts: [['Hampir selalu basah', 'Almost always wet'], ['Sering basah, linen diganti tiap giliran', 'Often wet, linen changed each shift'], ['Kadang basah, ganti linen sekali sehari', 'Sometimes wet, extra change once a day'], ['Jarang basah', 'Rarely wet']] },
  { id: 'aktivitas', name: ['Aktivitas', 'Activity'], opts: [['Terbaring di tempat tidur', 'Bedfast'], ['Hanya di kursi / kursi roda', 'Chairfast'], ['Kadang berjalan jarak pendek', 'Walks occasionally, short distances'], ['Sering berjalan', 'Walks frequently']] },
  { id: 'mobilitas', name: ['Mobilitas', 'Mobility'], opts: [['Tidak bisa mengubah posisi sama sekali', 'Cannot change position at all'], ['Sangat terbatas, perubahan kecil sesekali', 'Very limited, occasional slight shifts'], ['Sedikit terbatas, sering berubah posisi sedikit', 'Slightly limited, frequent small shifts'], ['Bebas bergerak', 'No limitation']] },
  { id: 'nutrisi', name: ['Nutrisi', 'Nutrition'], opts: [['Sangat kurang (jarang habis ⅓ porsi, puasa lama)', 'Very poor (rarely eats ⅓ of a meal, NPO long)'], ['Mungkin kurang (sekitar ½ porsi)', 'Probably inadequate (about ½ a meal)'], ['Cukup (lebih dari ½ porsi, atau sonde/TPN memadai)', 'Adequate (over ½ of meals, or adequate tube feed/TPN)'], ['Baik (hampir selalu habis)', 'Excellent (eats most of every meal)']] },
  { id: 'gesekan', name: ['Gesekan & geseran', 'Friction & shear'], opts: [['Bermasalah: perlu banyak bantuan, sering merosot', 'Problem: needs much help, slides down often'], ['Potensial bermasalah: bergerak lemah, kadang merosot', 'Potential problem: moves feebly, slides at times'], ['Tidak ada masalah tampak', 'No apparent problem']] },
]
const BANDS: { max: number; label: P; tone: string; acts: P[] }[] = [
  { max: 9, label: ['Risiko sangat tinggi', 'Very high risk'], tone: 'border-red-600/60 bg-red-600/10', acts: [['Ubah posisi tiap 2 jam atau lebih sering, catat jadwal', 'Reposition at least every 2 hours, log it'], ['Kasur/alas dinamis (angin) dan bantal penopang tumit', 'Dynamic (air) mattress and heel off-loading'], ['Kelola kelembapan: ganti segera, krim pelindung kulit', 'Manage moisture: change promptly, barrier cream'], ['Rujuk gizi; pantau kulit tiap giliran', 'Dietitian referral; check skin every shift']] },
  { max: 12, label: ['Risiko tinggi', 'High risk'], tone: 'border-red-500/50 bg-red-500/10', acts: [['Ubah posisi tiap 2 jam, miring 30°', 'Reposition every 2 hours, 30° tilt'], ['Kasur penurun tekanan, bebaskan tumit', 'Pressure-redistributing mattress, float heels'], ['Krim pelindung, linen kering dan rata', 'Barrier cream, dry smooth linen'], ['Evaluasi asupan gizi', 'Review nutrition intake']] },
  { max: 14, label: ['Risiko sedang', 'Moderate risk'], tone: 'border-amber-500/50 bg-amber-500/10', acts: [['Jadwal ubah posisi, miring 30°', 'Repositioning schedule, 30° tilt'], ['Bantal di antara lutut dan di bawah betis', 'Pillows between knees and under calves'], ['Jaga kulit kering dan bersih', 'Keep skin clean and dry']] },
  { max: 18, label: ['Risiko ringan', 'Mild risk'], tone: 'border-amber-400/50 bg-amber-400/10', acts: [['Dorong mobilisasi dan ubah posisi mandiri', 'Encourage mobilising and self-repositioning'], ['Periksa kulit di tonjolan tulang tiap hari', 'Check skin over bony points daily']] },
  { max: 23, label: ['Tidak berisiko', 'No risk'], tone: 'border-emerald-500/50 bg-emerald-500/10', acts: [['Nilai ulang bila kondisi berubah', 'Reassess if the condition changes']] },
]

export default function Braden() {
  const t = useT()
  const [ans, setAns] = useState<Record<string, number>>({})
  const [name, setName] = useState('')
  const done = AREAS.filter((a) => ans[a.id] !== undefined).length
  const score = AREAS.reduce((s, a) => s + (ans[a.id] ?? 0), 0)
  const complete = done === AREAS.length
  const band = BANDS.find((b) => score <= b.max)!
  const print = () => printHtml(t('Skala Braden', 'Braden scale'), `<h1>${escapeHtml(t('Penilaian Risiko Luka Tekan (Skala Braden)', 'Pressure Injury Risk (Braden Scale)'))}</h1><p>${escapeHtml(name)} · ${escapeHtml(new Date().toLocaleString(locale()))}</p><table><thead><tr><th>${escapeHtml(t('Aspek', 'Area'))}</th><th>${escapeHtml(t('Kondisi', 'Finding'))}</th><th class="n">${escapeHtml(t('Skor', 'Score'))}</th></tr></thead><tbody>${AREAS.map((a) => `<tr><td>${escapeHtml(t(...a.name))}</td><td>${escapeHtml(t(...a.opts[ans[a.id] - 1]))}</td><td class="n">${ans[a.id]}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">${escapeHtml(t('Total', 'Total'))} · ${escapeHtml(t(...band.label))}</td><td class="n">${score}</td></tr></tfoot></table><h2>${escapeHtml(t('Intervensi', 'Interventions'))}</h2><ul>${band.acts.map((x) => `<li>${escapeHtml(t(...x))}</li>`).join('')}</ul><p style="margin-top:30px">${escapeHtml(t('Penilai', 'Assessor'))}: ............................</p>`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2"><input className="h-10 w-64 rounded-lg border bg-background px-3 text-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Nama / No. RM (opsional)', 'Name / MRN (optional)')} aria-label={t('Nama pasien', 'Patient name')} /><button type="button" onClick={() => setAns({})} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{t('Ulang', 'Reset')}</button></div>
      <ol className="space-y-3">{AREAS.map((a, i) => <li key={a.id} className="rounded-xl border p-3"><p className="mb-2 text-sm font-medium">{i + 1}. {t(...a.name)}</p><div className="grid gap-1.5 sm:grid-cols-2">{a.opts.map((o, j) => <button key={j} type="button" onClick={() => setAns({ ...ans, [a.id]: j + 1 })} className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs ${ans[a.id] === j + 1 ? 'border-transparent bg-brand-fill text-brand-ink' : 'hover:bg-muted'}`}><b className="text-sm">{j + 1}</b><span>{t(...o)}</span></button>)}</div></li>)}</ol>
      <div className={`rounded-xl border p-4 ${complete ? band.tone : ''}`}>
        <p className="text-xs text-muted-foreground">{t('Skor Braden', 'Braden score')} {complete ? '' : `(${done}/${AREAS.length})`}</p>
        <p className="text-3xl font-bold">{score} <span className="text-lg font-semibold">{complete ? t(...band.label) : ''}</span></p>
        <p className="text-xs text-muted-foreground">{t('6–9 sangat tinggi · 10–12 tinggi · 13–14 sedang · 15–18 ringan · 19–23 tidak berisiko', '6–9 very high · 10–12 high · 13–14 moderate · 15–18 mild · 19–23 no risk')}</p>
        {complete && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{band.acts.map((x, i) => <li key={i}>{t(...x)}</li>)}</ul>}
      </div>
      <button type="button" disabled={!complete} onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t('Cetak lembar', 'Print form')}</button>
      <MedDisclaimer source="Bergstrom N, Braden BJ et al. Nurs Res 1987;36:205–10 (Braden Scale; deskripsi di sini ringkasan kami sendiri); EPUAP/NPIAP/PPPIA 2019 International Guideline. Batas kategori mengikuti yang lazim dipakai; ikuti SPO fasilitas." />
    </div>
  )
}
