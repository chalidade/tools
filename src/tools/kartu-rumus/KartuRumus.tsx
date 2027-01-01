import { Printer, RotateCcw, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { randomInt } from '@/tools/undian/draw'
import { BAB, type Bab } from './rumus'

// Formula cards: pick chapters of SMA maths, physics or chemistry → a
// cheat-sheet view, flashcards (name first, tap to reveal the formula) or
// printed cards, 8 per A4 page with a cut line.

type Subj = Bab['subject']
const SUBJ: [Subj, string, string][] = [['mat', 'Matematika', 'Maths'], ['fis', 'Fisika', 'Physics'], ['kim', 'Kimia', 'Chemistry']]

export default function KartuRumus() {
  const t = useT()
  const [subj, setSubj] = useState<Subj>('mat')
  const [picked, setPicked] = useState<string[]>(['kuadrat', 'barisan'])
  const [mode, setMode] = useState<'lembar' | 'kartu'>('lembar')
  const [order, setOrder] = useState<number[]>([])
  const [i, setI] = useState(0)
  const [show, setShow] = useState(false)
  const babs = BAB.filter((b) => b.subject === subj)
  const chosen = BAB.filter((b) => picked.includes(b.id))
  const cards = chosen.flatMap((b) => b.items.map((it) => ({ bab: b, it })))
  const seq = order.length === cards.length ? order : cards.map((_, k) => k)
  const cur = cards[seq[i % Math.max(1, cards.length)]]
  const shuffle = () => { const a = cards.map((_, k) => k); for (let k = a.length - 1; k > 0; k--) { const j = randomInt(k + 1); [a[k], a[j]] = [a[j], a[k]] } setOrder(a); setI(0); setShow(false) }
  const toggle = (id: string) => { setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]); setOrder([]); setI(0) }
  const print = () => printHtml(t('Kartu rumus', 'Formula cards'), `<style>.g{display:grid;grid-template-columns:1fr 1fr;gap:0}.c{border:1px dashed #999;padding:10px 12px;min-height:58mm;box-sizing:border-box;break-inside:avoid;display:flex;flex-direction:column}.b{font-size:9px;color:#666;text-transform:uppercase;letter-spacing:.05em}.h{font-weight:700;font-size:13px;margin:4px 0 8px}.f{font-family:'Cambria Math','Times New Roman',serif;font-size:17px;line-height:1.5;flex:1}.n{font-size:10px;color:#444}</style><div class="g">${cards.map(({ bab, it }) => `<div class="c"><div class="b">${escapeHtml(t(...bab.name))}</div><div class="h">${escapeHtml(t(...it.name))}</div><div class="f">${escapeHtml(it.f)}</div>${it.note ? `<div class="n">${escapeHtml(t(...it.note))}</div>` : ''}</div>`).join('')}</div>`)

  return (
    <div className="space-y-5">
      <Segmented label={t('Mata pelajaran', 'Subject')} value={subj} options={SUBJ.map(([v, i2, e]) => ({ value: v, label: t(i2, e) }))} onChange={(v) => setSubj(v as Subj)} />
      <div className="flex flex-wrap gap-2">{babs.map((b) => <button key={b.id} type="button" aria-pressed={picked.includes(b.id)} onClick={() => toggle(b.id)} className={`rounded-full border px-3 py-1 text-sm ${picked.includes(b.id) ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{t(...b.name)} <span className="opacity-60">{b.items.length}</span></button>)}</div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Tampilan', 'View')} value={mode} options={[{ value: 'lembar', label: t('Lembar rumus', 'Cheat sheet') }, { value: 'kartu', label: t('Kartu hafalan', 'Flashcards') }]} onChange={(v) => { setMode(v as 'lembar' | 'kartu'); setShow(false) }} />
        <button type="button" onClick={print} disabled={!cards.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Printer className="size-4" />{t(`Cetak ${cards.length} kartu`, `Print ${cards.length} cards`)}</button>
      </div>
      {!cards.length && <p className="text-sm text-muted-foreground">{t('Pilih minimal satu bab (bab dari mata pelajaran lain tetap ikut bila sudah dipilih).', 'Pick at least one chapter (chapters picked in other subjects stay in).')}</p>}
      {mode === 'lembar' ? <div className="space-y-4">{chosen.map((b) => (
        <div key={b.id} className="rounded-xl border p-3"><div className="mb-2 font-semibold">{t(...b.name)}</div>
          <div className="grid gap-2 sm:grid-cols-2">{b.items.map((it, k) => <div key={k} className="rounded-lg bg-muted/40 p-2"><div className="text-xs text-muted-foreground">{t(...it.name)}</div><div className="font-serif text-lg">{it.f}</div>{it.note && <div className="text-xs text-muted-foreground">{t(...it.note)}</div>}</div>)}</div></div>))}</div>
        : cur && <div className="space-y-3">
          <button type="button" onClick={() => setShow(!show)} className="flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 p-6 text-center">
            <span className="text-xs text-muted-foreground uppercase">{t(...cur.bab.name)} · {(i % cards.length) + 1}/{cards.length}</span>
            <span className="text-xl font-semibold">{t(...cur.it.name)}</span>
            {show ? <><span className="font-serif text-2xl text-brand-2">{cur.it.f}</span>{cur.it.note && <span className="text-sm text-muted-foreground">{t(...cur.it.note)}</span>}</> : <span className="text-sm text-muted-foreground">{t('Ingat rumusnya, lalu ketuk untuk melihat', 'Recall it, then tap to reveal')}</span>}
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setI((i - 1 + cards.length) % cards.length); setShow(false) }} className="h-10 flex-1 rounded-lg border text-sm">← {t('Sebelumnya', 'Previous')}</button>
            <button type="button" onClick={() => { setI((i + 1) % cards.length); setShow(false) }} className="h-10 flex-1 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink">{t('Berikutnya', 'Next')} →</button>
            <button type="button" onClick={shuffle} aria-label={t('Acak', 'Shuffle')} className="h-10 rounded-lg border px-3"><Shuffle className="size-4" /></button>
            <button type="button" onClick={() => { setOrder([]); setI(0); setShow(false) }} aria-label={t('Ulang', 'Restart')} className="h-10 rounded-lg border px-3"><RotateCcw className="size-4" /></button>
          </div>
        </div>}
      <Note>{t('Rumus baku SMA untuk Kurikulum Merdeka dan persiapan UTBK. Saat dicetak, satu A4 memuat 8 kartu dengan garis potong putus-putus.', 'Standard SMA formulas for the national curriculum and exam prep. Printed, one A4 holds 8 cards with dashed cut lines.')}</Note>
    </div>
  )
}
