import { useEffect, useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { getLang, useT } from '@/lib/i18n'
import { FLAGS, GROUPS, HEROES, PROVINCES, SONGS, type FlagSpec } from './data'
import { makeQ, type Kind, type Q } from './quiz'

type Mode = 'learn' | 'quiz'
const TOTAL = 15
const SECONDS = 20

function Flag({ spec, className = '' }: { spec: FlagSpec; className?: string }) {
  const [a, b] = spec.colors
  return (
    <svg viewBox="0 0 30 20" role="img" aria-label={spec.name[0]} className={`rounded border bg-white ${className}`}>
      {spec.kind === 'h' && spec.colors.map((col, i) => <rect key={i} x="0" y={(20 / spec.colors.length) * i} width="30" height={20 / spec.colors.length + 0.05} fill={col} />)}
      {spec.kind === 'v' && spec.colors.map((col, i) => <rect key={i} x={(30 / spec.colors.length) * i} y="0" width={30 / spec.colors.length + 0.05} height="20" fill={col} />)}
      {spec.kind === 'disc' && (
        <>
          <rect width="30" height="20" fill={a} />
          <circle cx="15" cy="10" r="6" fill={b} />
        </>
      )}
      {spec.kind === 'cross' && (
        <>
          <rect width="30" height="20" fill={a} />
          <rect x="9" y="0" width="4" height="20" fill={b} />
          <rect x="0" y="8" width="30" height="4" fill={b} />
        </>
      )}
    </svg>
  )
}

const KINDS: { value: Kind; label: [string, string] }[] = [
  { value: 'capital', label: ['Ibu kota', 'Capitals'] },
  { value: 'group', label: ['Pulau', 'Islands'] },
  { value: 'flag', label: ['Bendera', 'Flags'] },
  { value: 'hero', label: ['Pahlawan', 'Heroes'] },
  { value: 'song', label: ['Lagu daerah', 'Folk songs'] },
]

export default function KuisIndonesia() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('quiz')
  const [kind, setKind] = useState<Kind>('capital')
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Mode', 'Mode')} value={mode} onChange={setMode} options={[{ value: 'quiz', label: t('Kuis berwaktu', 'Timed quiz') }, { value: 'learn', label: t('Belajar', 'Study') }]} />
        <Segmented label={t('Topik', 'Topic')} value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k.value, label: t(k.label[0], k.label[1]) }))} />
      </div>
      {mode === 'quiz' ? <QuizRun key={kind} kind={kind} /> : <Study kind={kind} />}
      <p className="text-xs text-muted-foreground">
        {t(
          'Data disusun sendiri dari pengetahuan umum (daftar 38 provinsi Kemendagri, daftar Pahlawan Nasional, katalog lagu daerah); bendera digambar dari bentuk sederhana. Belum ada peta provinsi karena belum ada data batas wilayah berlisensi terbuka yang dibundel.',
          'Data is compiled from public knowledge (the 38-province list, the National Heroes list, folk-song catalogues); flags are drawn from simple shapes. There is no province map yet because no openly licensed boundary data is bundled.',
        )}
      </p>
    </div>
  )
}

function QuizRun({ kind }: { kind: Kind }) {
  const t = useT()
  const lang = getLang()
  const [records, setRecords] = useSaved<Record<string, number>>('kuis-indonesia:records', () => ({}))
  const [q, setQ] = useState<Q | null>(null)
  const [n, setN] = useState(0)
  const [score, setScore] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [left, setLeft] = useState(SECONDS)
  const [over, setOver] = useState(false)
  const playing = q !== null && !over

  const next = (nn: number, sc: number) => {
    if (nn >= TOTAL) {
      setOver(true)
      if (sc > (records[kind] ?? 0)) setRecords({ ...records, [kind]: sc })
      return
    }
    setQ(makeQ(kind, lang))
    setChosen(null)
    setLeft(SECONDS)
    setN(nn)
  }
  const start = () => {
    setOver(false)
    setScore(0)
    next(0, 0)
  }
  const answer = (opt: string | null) => {
    if (!q || chosen !== null) return
    setChosen(opt ?? '')
    const sc = score + (opt === q.answer ? 1 : 0)
    setScore(sc)
    setTimeout(() => next(n + 1, sc), 1100)
  }

  useEffect(() => {
    if (!playing || chosen !== null) return
    if (left <= 0) {
      answer(null)
      return
    }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, left, chosen])

  if (!playing) {
    return (
      <div className="space-y-3">
        {over && <p role="status" className="rounded-xl border p-4 text-lg font-semibold">{t(`Skor: ${score} dari ${TOTAL}`, `Score: ${score} of ${TOTAL}`)}</p>}
        <button type="button" onClick={start} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{over ? t('Main lagi', 'Play again') : t('Mulai', 'Start')}</button>
        <p className="text-sm text-muted-foreground">{t('Rekor topik ini', 'Best for this topic')}: <b>{records[kind] ?? 0}/{TOTAL}</b></p>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-sm">
        <span>{n + 1}/{TOTAL} · {t('Skor', 'Score')} {score}</span>
        <span className={left <= 5 ? 'font-bold text-destructive' : ''}>{left}s</span>
      </div>
      <p className="text-xl font-semibold">{t(q.prompt[0], q.prompt[1])}</p>
      {q.flag !== undefined && <Flag spec={FLAGS[q.flag]} className="w-56" />}
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => {
          const state = chosen === null ? '' : o === q.answer ? 'border-green-600 bg-green-600/15' : o === chosen ? 'border-destructive bg-destructive/10' : 'opacity-60'
          return (
            <button key={o} type="button" disabled={chosen !== null} onClick={() => answer(o)} className={`rounded-xl border px-4 py-3 text-left ${state || 'bg-muted/40 hover:bg-muted'}`}>
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Study({ kind }: { kind: Kind }) {
  const t = useT()
  const li = getLang() === 'en' ? 1 : 0
  if (kind === 'flag') {
    return (
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {FLAGS.map((f) => (
          <li key={f.name[0]} className="space-y-1 text-sm">
            <Flag spec={f} className="w-full" />
            <p className="font-medium">{f.name[li]}</p>
          </li>
        ))}
      </ul>
    )
  }
  const rows: [string, string][] =
    kind === 'capital' ? PROVINCES.map((p) => [p.name, p.capital])
    : kind === 'group' ? PROVINCES.map((p) => [p.name, GROUPS[p.group][li]])
    : kind === 'hero' ? HEROES.map((h) => [h.name, li ? h.en : h.id])
    : SONGS.map((s) => [s.title, s.origin])
  const head = {
    capital: [t('Provinsi', 'Province'), t('Ibu kota', 'Capital')],
    group: [t('Provinsi', 'Province'), t('Pulau', 'Island group')],
    hero: [t('Pahlawan', 'Hero'), t('Dikenal sebagai', 'Known for')],
    song: [t('Lagu', 'Song'), t('Asal', 'Origin')],
  }[kind]
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left"><tr><th className="p-2">{head[0]}</th><th className="p-2">{head[1]}</th></tr></thead>
        <tbody>
          {rows.map(([a, b]) => <tr key={a + b} className="border-t"><td className="p-2 font-medium">{a}</td><td className="p-2">{b}</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}
