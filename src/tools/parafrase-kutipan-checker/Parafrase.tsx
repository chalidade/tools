import { useState } from 'react'
import { Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { compare, sentences } from './similar'

// Paraphrase check against one source, entirely in the browser: shared
// word runs highlighted in both texts, the share of the paraphrase copied
// word for word, the longest copied run, and which sentences stayed too
// close to the source. A self-check before submitting, not a plagiarism
// database search.

const SRC = 'Project based learning merupakan model pembelajaran yang menggunakan proyek sebagai media. Peserta didik melakukan eksplorasi, penilaian, interpretasi, sintesis, dan informasi untuk menghasilkan berbagai bentuk hasil belajar. Model ini menuntut siswa bekerja secara kolaboratif dalam jangka waktu tertentu.'
const PARA = 'Menurut Pratama (2020), project based learning adalah model pembelajaran yang menggunakan proyek sebagai media belajar. Dalam model ini siswa menjelajahi masalah, menilai dan menafsirkan informasi hingga menghasilkan produk. Siswa juga dituntut bekerja sama dalam jangka waktu tertentu.'

function Marked({ text, spans }: { text: string; spans: [number, number][] }) {
  const out: React.ReactNode[] = []
  let at = 0
  spans.forEach(([s, e], i) => { if (s > at) out.push(text.slice(at, s)); out.push(<mark key={i} className="rounded bg-amber-300/70 px-0.5 text-inherit dark:bg-amber-500/40">{text.slice(s, e)}</mark>); at = e })
  out.push(text.slice(at))
  return <div className="max-h-80 overflow-y-auto rounded-xl border p-3 text-sm leading-relaxed whitespace-pre-wrap">{out}</div>
}

export default function Parafrase() {
  const t = useT()
  const [a, setA] = useState(SRC)
  const [b, setB] = useState(PARA)
  const [n, setN] = useState(4)
  const [stop, setStop] = useState(false)
  const r = compare(a, b, n, stop)
  const pct = r.copiedWords * 100
  const verdict = pct < 15 ? [t('Parafrase baik', 'Good paraphrase'), 'good'] : pct < 35 ? [t('Masih mirip, ubah lagi bagian yang ditandai', 'Still close, rework the marked parts'), undefined] : [t('Terlalu mirip — kutip langsung atau tulis ulang', 'Too close — quote it or rewrite'), 'bad']
  const sents = sentences(b).map((s) => { const best = Math.max(0, ...sentences(a).map((x) => compare(x, s, n, stop).copiedWords)); return { s, best } }).filter((x) => x.best >= 0.5)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block space-y-1 text-sm"><span>{t('Teks sumber (kutipan asli)', 'Source text (original)')}</span><textarea rows={8} className={`${inputCls} h-auto py-2`} value={a} onChange={(e) => setA(e.target.value)} /></label>
        <label className="block space-y-1 text-sm"><span>{t('Parafrase kamu', 'Your paraphrase')}</span><textarea rows={8} className={`${inputCls} h-auto py-2`} value={b} onChange={(e) => setB(e.target.value)} /></label>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Panjang rangkaian kata yang dianggap sama', 'Run length counted as copied')} value={String(n)} options={['3', '4', '5', '6'].map((x) => ({ value: x, label: t(`${x} kata`, `${x} words`) }))} onChange={(v) => setN(+v)} />
        <label className="flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} />{t('Abaikan kata umum (yang, dan, di…)', 'Ignore common words (the, and, of…)')}</label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Kata yang sama persis', 'Words copied verbatim')} value={`${fmt(pct, 0)}%`} tone={verdict[1] as 'good' | 'bad' | undefined} sub={verdict[0]} />
        <Stat label={t('Rangkaian terpanjang', 'Longest copied run')} value={t(`${r.longest.words} kata`, `${r.longest.words} words`)} sub={r.longest.text.length > 60 ? r.longest.text.slice(0, 60) + '…' : r.longest.text} />
        <Stat label={t('Kemiripan (Jaccard)', 'Similarity (Jaccard)')} value={`${fmt(r.jaccard * 100, 0)}%`} sub={t(`frasa ${n} kata`, `${n}-word phrases`)} />
        <Stat label={t('Jumlah kata', 'Word count')} value={`${r.wordsB}`} sub={t(`sumber ${r.wordsA} kata`, `source ${r.wordsA} words`)} />
      </Stats>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1"><div className="text-xs font-medium text-muted-foreground uppercase">{t('Sumber', 'Source')}</div><Marked text={a} spans={r.spansA} /></div>
        <div className="space-y-1"><div className="text-xs font-medium text-muted-foreground uppercase">{t('Parafrase', 'Paraphrase')}</div><Marked text={b} spans={r.spansB} /></div>
      </div>
      {sents.length > 0 && <div className="rounded-xl border p-3 text-sm"><div className="mb-1 font-medium">{t('Kalimat yang masih terlalu dekat dengan sumber', 'Sentences still too close to the source')}</div>
        <ul className="list-disc space-y-1 pl-5">{sents.map((x, i) => <li key={i}>{x.s} <span className="text-xs text-muted-foreground">({fmt(x.best * 100, 0)}%)</span></li>)}</ul></div>}
      <Note>{t('Semua dihitung di peramban ini, teks tidak dikirim ke mana pun. Alat ini hanya membandingkan dengan satu sumber yang kamu tempel, bukan mencari di internet seperti Turnitin. Parafrase yang baik mengubah struktur kalimat dan pilihan kata, tetap menyebut sumbernya; istilah teknis boleh tetap sama.', 'Everything runs in this browser; nothing is sent anywhere. It compares with the one source you paste, not the internet like Turnitin. A good paraphrase changes sentence structure and wording and still cites the source; technical terms may stay the same.')}</Note>
    </div>
  )
}
