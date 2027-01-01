import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Note } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { locale, useT } from '@/lib/i18n'

// Pain scales to show the patient: a 0–10 numeric scale with our own drawn
// faces (in the spirit of faces scales, not the Wong-Baker artwork), big
// enough to hand over in full screen; FLACC for young children and people
// who cannot report (our own short wording of its five items). A session
// log stays in memory only.

type P = [string, string]
const COLORS = ['#22c55e', '#4ade80', '#84cc16', '#a3e635', '#facc15', '#fbbf24', '#f59e0b', '#f97316', '#ef4444', '#dc2626', '#b91c1c']
const WORDS: P[] = [['Tidak nyeri', 'No pain'], ['', ''], ['Sedikit nyeri', 'Hurts a little'], ['', ''], ['Agak nyeri', 'Hurts more'], ['', ''], ['Nyeri', 'Hurts even more'], ['', ''], ['Sangat nyeri', 'Hurts a lot'], ['', ''], ['Nyeri tak tertahankan', 'Worst pain']]
const band = (n: number): P => (n === 0 ? ['tidak nyeri', 'no pain'] : n <= 3 ? ['nyeri ringan', 'mild pain'] : n <= 6 ? ['nyeri sedang', 'moderate pain'] : ['nyeri berat', 'severe pain'])

function Face({ level, size = 64 }: { level: number; size?: number }) {
  // level 0..10: mouth curve from smile to frown, brows tilt, tears at 8+.
  const f = level / 10
  const my = 66, curve = 14 - 28 * f
  const brow = f * 8
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={COLORS[level]} stroke="#111" strokeWidth="3" />
      <line x1="26" y1={30 + brow} x2="42" y2={30} stroke="#111" strokeWidth="3.5" strokeLinecap="round" opacity={f > 0.3 ? 1 : 0} />
      <line x1="58" y1={30} x2="74" y2={30 + brow} stroke="#111" strokeWidth="3.5" strokeLinecap="round" opacity={f > 0.3 ? 1 : 0} />
      {f < 0.85 ? <><circle cx="35" cy="42" r="5" fill="#111" /><circle cx="65" cy="42" r="5" fill="#111" /></> : <><path d="M28 42 L40 42" stroke="#111" strokeWidth="4" strokeLinecap="round" /><path d="M60 42 L72 42" stroke="#111" strokeWidth="4" strokeLinecap="round" /></>}
      <path d={`M30 ${my} Q50 ${my + curve} 70 ${my}`} fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
      {level >= 8 && <path d="M30 50 q-3 8 0 12 q3 -4 0 -12Z" fill="#60a5fa" />}
    </svg>
  )
}

const FLACC: { id: string; name: P; opts: P[] }[] = [
  { id: 'face', name: ['Wajah', 'Face'], opts: [['Tenang atau tersenyum', 'Relaxed or smiling'], ['Kadang meringis, mengerutkan dahi, menarik diri', 'Occasional grimace or frown, withdrawn'], ['Sering/terus dagu gemetar, rahang mengatup', 'Frequent or constant quivering chin, clenched jaw']] },
  { id: 'legs', name: ['Kaki', 'Legs'], opts: [['Posisi biasa atau santai', 'Normal position or relaxed'], ['Gelisah, tegang', 'Uneasy, restless, tense'], ['Menendang atau kaki ditarik ke atas', 'Kicking or legs drawn up']] },
  { id: 'act', name: ['Aktivitas', 'Activity'], opts: [['Berbaring tenang, bergerak mudah', 'Lying quietly, moves easily'], ['Menggeliat, bolak-balik, tegang', 'Squirming, shifting, tense'], ['Melengkung, kaku, atau menyentak', 'Arched, rigid or jerking']] },
  { id: 'cry', name: ['Menangis', 'Cry'], opts: [['Tidak menangis', 'No cry'], ['Merintih atau merengek, sesekali mengeluh', 'Moans or whimpers, occasional complaint'], ['Menangis terus, menjerit, sering mengeluh', 'Crying steadily, screams, frequent complaints']] },
  { id: 'cons', name: ['Dapat ditenangkan', 'Consolability'], opts: [['Tenang, santai', 'Content, relaxed'], ['Tenang bila disentuh, dipeluk atau diajak bicara', 'Reassured by touch, hugging or talking'], ['Sulit ditenangkan', 'Difficult to console']] },
]

export default function Nyeri() {
  const t = useT()
  const [tab, setTab] = useState<'nrs' | 'flacc'>('nrs')
  const [n, setN] = useState(0)
  const [fl, setFl] = useState<Record<string, number>>({})
  const [log, setLog] = useState<{ at: Date; kind: string; score: number }[]>([])
  const stage = useStage({ landscape: false })
  const big = stage.full
  const flDone = FLACC.every((x) => fl[x.id] !== undefined)
  const flScore = FLACC.reduce((a, x) => a + (fl[x.id] ?? 0), 0)
  const score = tab === 'nrs' ? n : flScore

  return (
    <div className="space-y-5">
      <Segmented label={t('Skala', 'Scale')} value={tab} options={[{ value: 'nrs', label: t('Angka 0–10 & wajah', 'Numeric 0–10 & faces') }, { value: 'flacc', label: t('FLACC (anak / tidak bisa bicara)', 'FLACC (child / non-verbal)') }]} onChange={(v) => setTab(v as 'nrs' | 'flacc')} />
      {tab === 'nrs' ? <>
        <Stage stage={stage} title={t('Seberapa nyeri?', 'How much does it hurt?')} className="rounded-xl border">
          <div className={`flex flex-col items-center justify-center gap-4 bg-white p-4 text-black ${big ? 'flex-1' : 'rounded-xl'}`}>
            <p className={`text-center font-bold ${big ? 'text-[min(6vw,5vh)]' : 'text-xl'}`}>{t('Seberapa nyeri yang kamu rasakan?', 'How much pain do you feel?')}</p>
            <div className="flex w-full flex-wrap justify-center gap-1 sm:flex-nowrap">
              {Array.from({ length: 11 }, (_, i) => (
                <button key={i} type="button" onClick={() => setN(i)} aria-label={String(i)} className={`flex min-w-0 flex-1 basis-[8%] flex-col items-center gap-1 rounded-xl p-1 ${n === i ? 'ring-4 ring-black' : ''}`}>
                  {i % 2 === 0 ? <Face level={i} size={big ? 90 : 52} /> : <div style={{ height: big ? 90 : 52 }} className="flex items-center"><div className="size-3 rounded-full" style={{ background: COLORS[i] }} /></div>}
                  <span className={`font-bold tabular-nums ${big ? 'text-3xl' : 'text-lg'}`}>{i}</span>
                  <span className={`text-center leading-tight ${big ? 'text-base' : 'text-[10px]'}`}>{t(...WORDS[i])}</span>
                </button>
              ))}
            </div>
            <div className="h-4 w-full rounded-full" style={{ background: `linear-gradient(90deg, ${COLORS.join(',')})` }} />
            <p className={`font-semibold ${big ? 'text-4xl' : 'text-2xl'}`}>{n} · {t(...band(n))}</p>
          </div>
        </Stage>
        <StageButton onClick={stage.enter} />
      </> : <>
        <ol className="space-y-3">{FLACC.map((x, i) => <li key={x.id} className="rounded-xl border p-3"><p className="mb-2 text-sm font-medium">{i + 1}. {t(...x.name)}</p><div className="grid gap-1.5 sm:grid-cols-3">{x.opts.map((o, j) => <button key={j} type="button" onClick={() => setFl({ ...fl, [x.id]: j })} className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs ${fl[x.id] === j ? 'border-transparent bg-brand-fill text-brand-ink' : 'hover:bg-muted'}`}><b className="text-sm">{j}</b><span>{t(...o)}</span></button>)}</div></li>)}</ol>
        <div className="rounded-xl border p-4"><p className="text-xs text-muted-foreground">FLACC {flDone ? '' : `(${Object.keys(fl).length}/5)`}</p><p className="text-3xl font-bold">{flScore} <span className="text-lg font-semibold">{flDone ? t(...(flScore === 0 ? ['santai, nyaman', 'relaxed, comfortable'] as P : flScore <= 3 ? ['tidak nyaman ringan', 'mild discomfort'] as P : flScore <= 6 ? ['nyeri sedang', 'moderate pain'] as P : ['nyeri berat', 'severe pain'] as P)) : ''}</span></p><p className="text-xs text-muted-foreground">{t('0 santai · 1–3 ringan · 4–6 sedang · 7–10 berat', '0 relaxed · 1–3 mild · 4–6 moderate · 7–10 severe')}</p></div>
      </>}
      <div className="space-y-2">
        <button type="button" disabled={tab === 'flacc' && !flDone} onClick={() => setLog([{ at: new Date(), kind: tab === 'nrs' ? 'NRS' : 'FLACC', score }, ...log])} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Plus className="size-4" />{t(`Catat skor ${score}`, `Log score ${score}`)}</button>
        {log.length > 0 && <ul className="space-y-1 text-sm">{log.map((l, i) => <li key={i} className="flex gap-3"><span className="font-mono text-muted-foreground">{l.at.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}</span><span>{l.kind}</span><b>{l.score}</b></li>)}</ul>}
      </div>
      <Note>{t('Skala angka untuk pasien yang bisa menilai sendiri (umumnya ≥ 8 tahun); wajah membantu anak sekitar 3–7 tahun dan pasien yang sulit dengan angka. Wajah di sini gambar kami sendiri. FLACC untuk anak 2 bulan–7 tahun atau pasien yang tidak bisa berkomunikasi. Catatan hanya tersimpan selama halaman terbuka.', 'The numeric scale is for patients who can rate their own pain (usually ≥ 8 years); faces help children about 3–7 and patients who struggle with numbers. The faces here are our own drawings. FLACC is for children 2 months–7 years or patients who cannot communicate. The log lasts only while the page is open.')}</Note>
      <MedDisclaimer source="Hawker GA et al. Arthritis Care Res 2011;63:S240 (NRS); Merkel SI et al. Pediatr Nurs 1997;23:293–7 (FLACC; deskripsi diringkas dengan kata kami)." />
    </div>
  )
}
