import { useState } from 'react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { det, inverse, parseFr, sarrus, solve, type M, type Step } from './frac'

// Matrix homework helper with exact fractions: determinant (ad − bc,
// Sarrus for 3×3, row reduction for any size), inverse (adj/det for 2×2,
// Gauss–Jordan otherwise) and systems of linear equations (Gauss–Jordan,
// with "no solution" and "infinitely many" handled), every row operation
// shown.

type Mode = 'det' | 'inv' | 'spl'
const VARS = ['x', 'y', 'z', 'w']
const START: Record<number, string[][]> = {
  2: [['2', '1', '5'], ['1', '-3', '-1']],
  3: [['2', '1', '-1', '8'], ['-3', '-1', '2', '-11'], ['-2', '1', '2', '-3']],
  4: [['1', '1', '1', '1', '10'], ['2', '-1', '1', '0', '3'], ['0', '1', '-1', '2', '7'], ['1', '0', '2', '-1', '3']],
}

function Mat({ m, split }: { m: M; split?: number }) {
  return (
    <table className="inline-table border-x-2 border-foreground/60 font-mono text-sm"><tbody>{m.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} className={`px-2 py-0.5 text-right ${split !== undefined && j === split ? 'border-l border-foreground/40' : ''}`}>{x.toString()}</td>)}</tr>)}</tbody></table>
  )
}

function Steps({ steps, split }: { steps: Step[]; split?: number }) {
  const t = useT()
  if (!steps.length) return null
  return <details className="rounded-xl border p-3" open={steps.length <= 8}><summary className="cursor-pointer text-sm font-medium">{t(`Langkah eliminasi (${steps.length})`, `Elimination steps (${steps.length})`)}</summary>
    <ol className="mt-2 space-y-3">{steps.map((s, i) => <li key={i} className="flex flex-wrap items-center gap-3"><span className="w-6 text-xs text-muted-foreground">{i + 1}.</span><span className="min-w-48 font-mono text-xs">{s.op}</span><Mat m={s.m} split={split} /></li>)}</ol></details>
}

export default function Matriks() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('spl')
  const [n, setN] = useState(3)
  const [cells, setCells] = useState<string[][]>(START[3])
  const resize = (k: number) => { setN(k); setCells(START[k]) }
  const cols = mode === 'spl' ? n + 1 : n
  const parsed = cells.map((r) => r.slice(0, cols).map(parseFr))
  const bad = parsed.some((r) => r.some((x) => x === null))
  const A = bad ? null : (parsed as M)
  const sq = A?.map((r) => r.slice(0, n)) ?? null
  const setCell = (i: number, j: number, v: string) => setCells(cells.map((r, a) => (a === i ? r.map((x, b) => (b === j ? v : x)) : r)))

  let out: React.ReactNode = null
  if (sq && A) {
    if (mode === 'det') {
      const d = det(sq)
      out = <div className="space-y-3">
        {n === 2 && <p className="font-mono text-sm">det = ad − bc = ({sq[0][0].toString()})({sq[1][1].toString()}) − ({sq[0][1].toString()})({sq[1][0].toString()}) = <b>{d.value.toString()}</b></p>}
        {n === 3 && (() => { const s = sarrus(sq); return <p className="font-mono text-sm">{t('Sarrus', 'Sarrus')}: ({s.plus.map((x) => x.toString()).join(' + ')}) − ({s.minus.map((x) => x.toString()).join(' + ')}) = <b>{s.value.toString()}</b></p> })()}
        <p className="text-lg">det(A) = <b className="font-mono">{d.value.toString()}</b>{d.value.d !== 1 && <span className="text-sm text-muted-foreground"> ≈ {d.value.toNumber().toFixed(4)}</span>}</p>
        {n > 2 && <p className="text-sm text-muted-foreground">{t(`Lewat reduksi baris: det = hasil kali pembagi pivot × (−1)^${d.swaps} pertukaran baris.`, `By row reduction: det = product of pivot divisors × (−1)^${d.swaps} row swaps.`)}</p>}
        {n > 2 && <Steps steps={d.steps} />}
      </div>
    } else if (mode === 'inv') {
      const r = inverse(sq)
      const d = det(sq).value
      out = <div className="space-y-3">
        {!r.inv ? <ErrorNote message={t('Determinan = 0, matriks singular: tidak punya invers.', 'Determinant = 0: the matrix is singular and has no inverse.')} /> : <>
          {n === 2 && <p className="font-mono text-sm">A⁻¹ = 1/det · [d −b; −c a] = 1/{d.toString()} · [{sq[1][1].toString()} {sq[0][1].neg().toString()}; {sq[1][0].neg().toString()} {sq[0][0].toString()}]</p>}
          <div className="flex items-center gap-3"><span>A⁻¹ =</span><Mat m={r.inv} /></div>
          <p className="text-sm text-muted-foreground">det(A) = {d.toString()}</p>
        </>}
        <p className="text-sm text-muted-foreground">{t('Gauss–Jordan pada [A | I] sampai menjadi [I | A⁻¹]:', 'Gauss–Jordan on [A | I] until it becomes [I | A⁻¹]:')}</p>
        <Steps steps={r.steps} split={n} />
      </div>
    } else {
      const r = solve(A)
      const free = VARS.slice(0, n).filter((_, j) => !r.pivots.includes(j))
      out = <div className="space-y-3">
        {r.kind === 'one' && <div className="flex flex-wrap gap-4 text-lg">{r.x!.map((v, j) => <span key={j} className="font-mono"><b>{VARS[j]}</b> = {v.toString()}{v.d !== 1 && <span className="text-sm text-muted-foreground"> ≈ {v.toNumber().toFixed(4)}</span>}</span>)}</div>}
        {r.kind === 'none' && <ErrorNote message={t('Tidak ada penyelesaian: muncul baris 0 = bukan nol (persamaan saling bertentangan).', 'No solution: a row reads 0 = non-zero (the equations contradict).')} />}
        {r.kind === 'many' && <div className="space-y-1 text-sm"><p className="font-medium">{t(`Tak hingga banyak penyelesaian. Variabel bebas: ${free.join(', ')}`, `Infinitely many solutions. Free variables: ${free.join(', ')}`)}</p>
          {r.pivots.map((c, i) => { const row = r.m[i]; const terms = free.map((f) => { const j = VARS.indexOf(f); const k = row[j]; return k.isZero() ? '' : `${k.n > 0 ? ' − ' : ' + '}${(k.n > 0 ? k : k.neg()).isOne() ? '' : (k.n > 0 ? k : k.neg()).toString()}${f}` }).join(''); return <p key={c} className="font-mono">{VARS[c]} = {row[n].toString()}{terms}</p> })}</div>}
        <Steps steps={r.steps} split={n} />
      </div>
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Hitung', 'Compute')} value={mode} options={[{ value: 'spl', label: t('SPL', 'Linear system') }, { value: 'det', label: t('Determinan', 'Determinant') }, { value: 'inv', label: t('Invers', 'Inverse') }]} onChange={(v) => setMode(v as Mode)} />
        <Segmented label={t('Ukuran', 'Size')} value={String(n)} options={['2', '3', '4'].map((x) => ({ value: x, label: `${x}×${x}` }))} onChange={(v) => resize(+v)} />
      </div>
      <div className="overflow-x-auto"><table><tbody>{Array.from({ length: n }, (_, i) => (
        <tr key={i}>{Array.from({ length: cols }, (_, j) => (
          <td key={j} className="p-1">{mode === 'spl' && j === n && <span className="mr-1">=</span>}
            <input className={`${inputCls} inline-block h-10 w-16 max-w-16 text-center font-mono ${parseFr(cells[i]?.[j] ?? '') === null ? 'border-red-500' : ''}`} value={cells[i]?.[j] ?? ''} onChange={(e) => setCell(i, j, e.target.value)} aria-label={mode === 'spl' && j < n ? `${VARS[j]} ${i + 1}` : `a${i + 1}${j + 1}`} />
            {mode === 'spl' && j < n && <span className="ml-1 font-mono">{VARS[j]}{j < n - 1 ? ' +' : ''}</span>}
          </td>))}</tr>))}</tbody></table></div>
      {bad ? <ErrorNote message={t('Isi dengan bilangan bulat, desimal, atau pecahan seperti 3/4.', 'Use integers, decimals or fractions like 3/4.')} /> : out}
      <Note>{t('Semua hitungan memakai pecahan eksak, jadi hasil seperti 7/3 tidak dibulatkan. Notasi langkah: R2 → R2 − 3·R1 artinya baris 2 dikurangi 3 kali baris 1. Untuk SPL, bilangan di kanan tanda = adalah konstanta.', 'All arithmetic uses exact fractions, so answers like 7/3 are not rounded. Step notation: R2 → R2 − 3·R1 means row 2 minus 3 times row 1. For systems, the number right of = is the constant.')}</Note>
    </div>
  )
}
