import { useMemo, useState } from 'react'
import { Printer, Shuffle } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { tr, useT } from '@/lib/i18n'
import { LEVELS, answer, generate, show, type Op, type Settings } from './gen'

const OPS: Op[] = ['+', '-', '×', ':']
const OP_LABEL: Record<Op, string> = { '+': '+', '-': '−', '×': '×', ':': ':' }

interface State extends Settings {
  level: string
  title: string
  cols: number
  seed: string
  packs: number
}

const initial = (): State => ({
  ...LEVELS[0].s,
  level: 'k1',
  count: 30,
  missing: false,
  title: tr('Lembar Kerja Matematika', 'Math Worksheet'),
  cols: 3,
  seed: 'A',
  packs: 1,
})

const letter = (i: number) => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? Math.floor(i / 26) : '')

export default function LkMatematika() {
  const t = useT()
  const [s, setS] = useSaved<State>('lembar-kerja-matematika-acak', initial)
  const set = (p: Partial<State>) => setS({ ...s, ...p })
  const divide = t(':', '÷')
  const [showKey, setShowKey] = useState(false)

  const settings = (): Settings => ({
    ...s,
    count: Math.min(100, Math.max(1, Math.floor(s.count) || 1)),
    addMax: Math.max(5, s.addMax),
    mulA: Math.max(2, s.mulA),
    mulB: Math.max(2, s.mulB),
  })
  const problems = useMemo(() => generate(settings(), s.seed), [s]) // eslint-disable-line react-hooks/exhaustive-deps

  const pickLevel = (id: string) => {
    const L = LEVELS.find((l) => l.id === id)
    if (L) set({ ...L.s, level: id })
  }
  const toggleOp = (op: Op) => set({ ops: s.ops.includes(op) ? s.ops.filter((o) => o !== op) : [...s.ops, op] })

  const print = () => {
    const packs = Math.min(10, Math.max(1, Math.floor(s.packs) || 1))
    const cols = Math.min(4, Math.max(1, s.cols))
    const grid = (items: string[]) =>
      `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px 18px;font:15px ui-monospace,Menlo,monospace">${items
        .map((x, i) => `<div><b style="color:#888;font-weight:400">${i + 1}.</b> ${escapeHtml(x)}</div>`)
        .join('')}</div>`
    const head = (code: string) =>
      `<h1>${escapeHtml(s.title)}</h1><p>${t('Nama', 'Name')}: ______________________ &nbsp; ${t('Kelas', 'Class')}: ______ &nbsp; ${t('Nilai', 'Score')}: ______ &nbsp; ${t('Paket', 'Set')} ${escapeHtml(code)}</p>`
    const seeds = Array.from({ length: packs }, (_, i) => (packs === 1 ? s.seed : `${s.seed}${letter(i)}`))
    const sheets = seeds.map((code) => {
      const ps = generate(settings(), code)
      return { code, html: head(code) + grid(ps.map((p) => show(p, false, divide))), key: ps }
    })
    const keys = sheets
      .map(
        ({ code, key }) =>
          `<h2>${t('Kunci jawaban', 'Answer key')} · ${t('Paket', 'Set')} ${escapeHtml(code)}</h2>` +
          `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px 12px;font:12px ui-monospace,Menlo,monospace">${key
            .map((p, i) => `<div>${i + 1}. <b>${answer(p)}</b></div>`)
            .join('')}</div>`,
      )
      .join('')
    const brk = '<div style="break-after:page"></div>'
    printHtml(s.title, sheets.map((x) => x.html).join(brk) + brk + keys)
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t('Tingkat', 'Level')}</span>
            <select className={inputCls} value={s.level} onChange={(e) => pickLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {t(...l.label)}
                </option>
              ))}
            </select>
          </label>
          <div>
            <div className="mb-1.5 text-sm font-medium">{t('Operasi', 'Operations')}</div>
            <div className="flex gap-2">
              {OPS.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => toggleOp(op)}
                  className={`h-10 w-12 rounded-lg border text-lg font-semibold ${s.ops.includes(op) ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}
                  aria-pressed={s.ops.includes(op)}
                >
                  {op === ':' ? divide : OP_LABEL[op]}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Batas + −', 'Max + −')} numeric value={String(s.addMax)} onChange={(v) => set({ addMax: num(v) })} />
            <Field label={t('Faktor 1 ×', 'Factor 1 ×')} numeric value={String(s.mulA)} onChange={(v) => set({ mulA: num(v) })} />
            <Field label={t('Faktor 2 ×', 'Factor 2 ×')} numeric value={String(s.mulB)} onChange={(v) => set({ mulB: num(v) })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Jumlah soal', 'Problems')} numeric value={String(s.count)} onChange={(v) => set({ count: num(v) })} />
            <Field numeric={false} label={t('Kode paket', 'Set code')} value={s.seed} onChange={(v) => set({ seed: v.slice(0, 12) })} />
            <Field label={t('Jumlah paket', 'Sets')} numeric value={String(s.packs)} onChange={(v) => set({ packs: num(v) })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={s.missing} onChange={(e) => set({ missing: e.target.checked })} />
            {t('Kadang sembunyikan angka, bukan hasil (□ + 3 = 7)', 'Sometimes hide a number instead of the result (□ + 3 = 7)')}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={s.negative} onChange={(e) => set({ negative: e.target.checked })} />
            {t('Boleh hasil negatif', 'Allow negative results')}
          </label>
          <Field numeric={false} label={t('Judul lembar', 'Sheet title')} value={s.title} onChange={(v) => set({ title: v })} />
          <Segmented label={t('Kolom', 'Columns')} value={s.cols} onChange={(v) => set({ cols: v })} options={[2, 3, 4].map((v) => ({ value: v, label: String(v) }))} />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">
              <Printer className="size-4" /> {t('Cetak / PDF + kunci', 'Print / PDF + key')}
            </button>
            <button
              type="button"
              onClick={() => set({ seed: Math.random().toString(36).slice(2, 6).toUpperCase() })}
              className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"
            >
              <Shuffle className="size-4" /> {t('Acak ulang', 'Reshuffle')}
            </button>
            <label className="ml-auto flex items-center gap-2 text-sm">
              <input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} />
              {t('Tampilkan jawaban', 'Show answers')}
            </label>
          </div>
          <div className="rounded-xl border bg-white p-5 text-black">
            <div className="text-lg font-semibold">{s.title}</div>
            <div className="mb-4 text-xs text-neutral-500">
              {t('Nama', 'Name')}: ________ · {t('Paket', 'Set')} {s.seed}
            </div>
            <ol className="grid overflow-x-auto gap-x-3 gap-y-3 font-mono text-[13px]" style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, s.cols))}, minmax(max-content, 1fr))` }}>
              {problems.map((p, i) => (
                <li key={i} className="whitespace-nowrap">
                  <span className="text-neutral-400">{i + 1}.</span> {show(p, showKey, divide)}
                </li>
              ))}
            </ol>
          </div>
          <Note>
            {t(
              'Kode paket yang sama selalu menghasilkan soal yang sama, jadi kunci jawaban bisa dicetak ulang kapan saja. Lebih dari satu paket memberi tiap murid soal berbeda (kode A, AA, AB…).',
              'The same set code always gives the same problems, so the key can be reprinted any time. More than one set gives each student different problems.',
            )}
          </Note>
        </div>
      </div>
    </div>
  )
}
