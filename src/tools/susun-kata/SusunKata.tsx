import { useEffect, useMemo, useRef, useState } from 'react'
import { Delete, Shuffle } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { DICT, clean, findWords, randomLetters, score } from './anagram'

type Mode = 'play' | 'solve'
const btn = 'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40'

export default function SusunKata() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('play')
  return (
    <div className="space-y-5">
      <Segmented label={t('Pilih', 'Pick')} value={mode} onChange={setMode} options={[{ value: 'play', label: t('Main (berwaktu)', 'Play (timed)') }, { value: 'solve', label: t('Pemecah anagram', 'Anagram solver') }]} />
      {mode === 'play' ? <Play /> : <Solve />}
      <p className="text-xs text-muted-foreground">
        {t(
          `Daftar kata (${DICT.length} kata) disusun sendiri dari kosakata sehari-hari dan sudah disaring dari kata kasar; kata yang jarang tidak ada di dalamnya, jadi jawaban yang benar mungkin belum terdaftar.`,
          `The word list (${DICT.length} words) is our own, built from everyday Indonesian vocabulary and filtered of rude words; rarer words are missing, so a valid answer may not be listed.`,
        )}
      </p>
    </div>
  )
}

function Play() {
  const t = useT()
  const [len, setLen] = useState<6 | 7>(6)
  const [secs, setSecs] = useState<60 | 90 | 120>(90)
  const [letters, setLetters] = useState('')
  const [used, setUsed] = useState<number[]>([]) // indices into letters
  const [found, setFound] = useState<string[]>([])
  const [left, setLeft] = useState(0)
  const [msg, setMsg] = useState('')
  const [best, setBest] = useSaved<Record<string, number>>('susun-kata:best', () => ({}))
  const running = left > 0
  const total = useMemo(() => found.reduce((a, w) => a + score(w), 0), [found])
  const all = useMemo(() => (letters ? findWords(letters) : []), [letters])
  const key = `${len}:${secs}`
  const endRef = useRef(false)

  const word = used.map((i) => letters[i]).join('')

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setLeft((l) => l - 1), 1000)
    return () => clearInterval(id)
  }, [running])
  useEffect(() => {
    if (letters && left === 0 && endRef.current) {
      endRef.current = false
      if (total > (best[key] ?? 0)) setBest((b) => ({ ...b, [key]: total }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  function start() {
    setLetters(randomLetters(len, randomInt))
    setUsed([])
    setFound([])
    setMsg('')
    setLeft(secs)
    endRef.current = true
  }
  const shuffle = () => {
    const a = letters.split('')
    for (let i = a.length - 1; i > 0; i--) {
      const j = randomInt(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    setLetters(a.join(''))
    setUsed([])
  }
  function submit() {
    if (!running || !word) return
    if (word.length < 3) setMsg(t('Minimal 3 huruf.', 'At least 3 letters.'))
    else if (found.includes(word)) setMsg(t('Sudah ditemukan.', 'Already found.'))
    else if (!all.includes(word)) setMsg(t(`"${word}" tidak ada di daftar.`, `"${word}" is not in the list.`))
    else {
      setFound((f) => [word, ...f])
      setMsg(`+${score(word)}`)
    }
    setUsed([])
  }
  useEffect(() => {
    if (!running) return
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === 'Enter') submit()
      else if (e.key === 'Backspace') setUsed((u) => u.slice(0, -1))
      else if (/^[a-z]$/i.test(e.key)) {
        const ch = e.key.toLowerCase()
        const i = letters.split('').findIndex((c, k) => c === ch && !used.includes(k))
        if (i >= 0) setUsed((u) => [...u, i])
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Huruf', 'Letters')} value={len} onChange={setLen} disabled={running} options={[{ value: 6, label: '6' }, { value: 7, label: '7' }]} />
        <Segmented label={t('Waktu', 'Time')} value={secs} onChange={setSecs} disabled={running} options={[{ value: 60, label: '60 s' }, { value: 90, label: '90 s' }, { value: 120, label: '120 s' }]} />
        <button type="button" onClick={start} className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink">{running ? t('Ulang', 'Restart') : t('Mulai', 'Start')}</button>
      </div>
      {letters && (
        <>
          <p className="font-mono text-sm" aria-live="off">⏱ {left}s · {t('Skor', 'Score')} {total}{best[key] ? ` · ${t('rekor', 'best')} ${best[key]}` : ''}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('Huruf', 'Letters')}>
            {letters.split('').map((ch, i) => (
              <button key={i} type="button" disabled={!running || used.includes(i)} onClick={() => setUsed((u) => [...u, i])} className="grid size-12 place-items-center rounded-xl border text-xl font-bold uppercase disabled:opacity-30">{ch}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="min-h-10 min-w-40 rounded-xl border px-4 py-2 font-mono text-lg uppercase tracking-widest">{word || '…'}</span>
            <button type="button" className={btn} disabled={!running} onClick={() => setUsed((u) => u.slice(0, -1))} aria-label={t('Hapus', 'Delete')}><Delete className="size-4" /></button>
            <button type="button" className={btn} disabled={!running} onClick={shuffle}><Shuffle className="size-4" />{t('Acak', 'Shuffle')}</button>
            <button type="button" className="rounded-xl bg-brand-fill px-4 py-2 text-sm font-medium text-brand-ink disabled:opacity-40" disabled={!running} onClick={submit}>{t('Kirim', 'Submit')}</button>
            <span className="text-sm text-muted-foreground" aria-live="polite">{msg}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">{found.map((w) => <span key={w} className="rounded-full border px-2.5 py-0.5 text-sm uppercase">{w}</span>)}</div>
          {!running && (
            <div className="space-y-2 rounded-xl border p-3">
              <p className="text-sm font-medium">{t(`Waktu habis! ${found.length} dari ${all.length} kata, skor ${total}.`, `Time's up! ${found.length} of ${all.length} words, score ${total}.`)}</p>
              <p className="text-sm text-muted-foreground">{t('Semua kata:', 'All words:')} {all.map((w) => (found.includes(w) ? w : `(${w})`)).join(', ')}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Solve() {
  const t = useT()
  const [text, setText] = useState('')
  const [exact, setExact] = useState(false)
  const letters = clean(text)
  const res = useMemo(() => (letters.length >= 3 ? findWords(letters, { exact }) : []), [letters, exact])
  const groups = useMemo(() => {
    const g: Record<number, string[]> = {}
    for (const w of res) (g[w.length] ??= []).push(w)
    return Object.entries(g).sort((a, b) => Number(b[0]) - Number(a[0]))
  }, [res])
  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Huruf yang kamu punya (3–12)', 'Your letters (3–12)')}
        <input value={text} maxLength={12} onChange={(e) => setText(e.target.value)} placeholder="mis. tamin" className="block w-full max-w-sm rounded-lg border bg-background px-3 py-2 font-mono text-base uppercase tracking-widest text-foreground" />
      </label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={exact} onChange={(e) => setExact(e.target.checked)} /> {t('Pakai semua huruf (anagram penuh)', 'Use every letter (full anagram)')}</label>
      {letters.length >= 3 ? (
        res.length ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{t(`${res.length} kata ditemukan.`, `${res.length} words found.`)}</p>
            {groups.map(([n, ws]) => (
              <div key={n} className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">{n} {t('huruf', 'letters')}</p>
                <div className="flex flex-wrap gap-1.5">{ws.map((w) => <span key={w} className="rounded-full border px-2.5 py-0.5 text-sm uppercase">{w}</span>)}</div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground">{t('Tidak ada kata yang cocok di daftar.', 'No matching word in the list.')}</p>
      ) : null}
    </div>
  )
}
