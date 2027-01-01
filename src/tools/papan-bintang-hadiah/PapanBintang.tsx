import { useState } from 'react'
import { Minus, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, num, inputCls } from '@/components/tool/Form'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { playTone, unlockAudio } from '@/lib/alarm'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Reward chart for a class or a family: each child with a star count toward
// a goal and the reward, stars added with one tap (with a happy sound) on a
// full-screen board, the child who reaches the goal celebrated; or a printed
// chart with empty stars to colour or stick.

interface Kid { id: string; name: string; emoji: string; stars: number }
interface S { title: string; goal: string; reward: string; kids: Kid[] }
const AVATARS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐯', '🐸', '🐵', '🦁', '🐨', '🐧', '🦄']

export default function PapanBintang() {
  const t = useT()
  const [s, setS] = useSaved<S>('papan-bintang-hadiah', () => ({ title: 'Bintang Anak Hebat', goal: '10', reward: 'Stiker spesial & jadi pemimpin doa', kids: ['Aisyah', 'Bima', 'Citra', 'Dafa'].map((name, i) => ({ id: rowId(), name, emoji: AVATARS[i], stars: [7, 4, 10, 2][i] })) }))
  const [newName, setNewName] = useState('')
  const [sure, setSure] = useState(false)
  const stage = useStage()
  const goal = Math.max(1, num(s.goal))
  const add = (id: string, d: number) => { unlockAudio(); const k = s.kids.find((x) => x.id === id); if (!k) return; const n = Math.max(0, k.stars + d); if (d > 0) playTone(n >= goal ? 'bell' : 'chime', 0.5); setS({ ...s, kids: s.kids.map((x) => (x.id === id ? { ...x, stars: n } : x)) }) }
  const reset = () => { if (!sure) { setSure(true); return } setSure(false); setS({ ...s, kids: s.kids.map((k) => ({ ...k, stars: 0 })) }) }
  const big = stage.full
  const print = () => {
    const e = escapeHtml
    const cells = Math.min(goal, 20)
    printHtml(s.title, `<h1 style="text-align:center;font-size:28px">${e(s.title)}</h1><p style="text-align:center;color:#000;font-size:15px">${t(`Kumpulkan ${goal} bintang`, `Collect ${goal} stars`)} → ${e(s.reward)}</p><table>${s.kids.map((k) => `<tr><td style="font-size:18px;font-weight:700;width:30%">${k.emoji} ${e(k.name)}</td><td style="font-size:26px;letter-spacing:4px;color:#f59e0b">${'☆'.repeat(cells)}</td></tr>`).join('')}</table>`)
  }

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={s.title} className="rounded-xl border">
        <div className={`space-y-3 bg-gradient-to-b from-sky-100 to-amber-50 p-4 text-black ${big ? 'flex-1 overflow-auto' : 'rounded-xl'}`}>
          <p className={`text-center font-extrabold ${big ? 'text-[min(5vw,7vh)]' : 'text-2xl'}`}>{s.title}</p>
          <p className="text-center text-sm">{t(`${goal} bintang`, `${goal} stars`)} = {s.reward}</p>
          <div className={`grid gap-3 ${big ? 'grid-cols-2' : 'sm:grid-cols-2'}`}>
            {s.kids.map((k) => { const done = k.stars >= goal; return (
              <div key={k.id} className={`flex items-center gap-3 rounded-2xl bg-white/80 p-3 shadow ${done ? 'ring-4 ring-amber-400' : ''}`}>
                <span className={big ? 'text-[min(6vw,8vh)]' : 'text-4xl'}>{k.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-bold ${big ? 'text-[min(3vw,4vh)]' : 'text-lg'}`}>{k.name} {done && '🎉'}</p>
                  <p className={`break-all leading-tight ${big ? 'text-[min(2.6vw,3.6vh)]' : 'text-xl'}`}>{'⭐'.repeat(Math.min(k.stars, goal))}<span className="opacity-25">{'⭐'.repeat(Math.max(0, goal - k.stars))}</span>{k.stars > goal && <span className="ml-1 text-sm font-bold">+{k.stars - goal}</span>}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <button type="button" onClick={() => add(k.id, 1)} aria-label={t(`Tambah bintang ${k.name}`, `Add a star for ${k.name}`)} className={`flex items-center justify-center rounded-xl bg-amber-400 font-bold text-black ${big ? 'size-16 text-3xl' : 'size-11 text-xl'}`}>+⭐</button>
                  <button type="button" onClick={() => add(k.id, -1)} aria-label={t(`Kurangi bintang ${k.name}`, `Remove a star from ${k.name}`)} className="flex h-6 items-center justify-center rounded-lg bg-black/10"><Minus className="size-3" /></button>
                </div>
              </div>) })}
          </div>
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        <StageButton onClick={stage.enter} />
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak papan kosong', 'Print blank chart')}</button>
        <button type="button" onClick={reset} onBlur={() => setSure(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm text-red-500">{sure ? t('Yakin? Semua bintang jadi 0', 'Sure? All stars back to 0') : t('Mulai minggu baru', 'Start a new week')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Judul', 'Title')} numeric={false} value={s.title} onChange={(v) => setS({ ...s, title: v })} />
        <Field label={t('Target bintang', 'Star goal')} value={s.goal} onChange={(v) => setS({ ...s, goal: v })} />
        <Field label={t('Hadiah', 'Reward')} numeric={false} value={s.reward} onChange={(v) => setS({ ...s, reward: v })} />
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        {s.kids.map((k) => (
          <div key={k.id} className="flex items-center gap-2">
            <select className={`${inputCls} w-20 max-w-20 text-xl`} value={k.emoji} onChange={(e) => setS({ ...s, kids: s.kids.map((x) => (x.id === k.id ? { ...x, emoji: e.target.value } : x)) })} aria-label={t('Gambar', 'Avatar')}>{AVATARS.map((a) => <option key={a} value={a}>{a}</option>)}</select>
            <input className={`${inputCls} min-w-0 flex-1`} value={k.name} onChange={(e) => setS({ ...s, kids: s.kids.map((x) => (x.id === k.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Nama', 'Name')} />
            <span className="w-12 text-right tabular-nums">{k.stars}⭐</span>
            <button type="button" onClick={() => setS({ ...s, kids: s.kids.filter((x) => x.id !== k.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; setS({ ...s, kids: [...s.kids, { id: rowId(), name: newName.trim(), emoji: AVATARS[s.kids.length % AVATARS.length], stars: 0 }] }); setNewName('') }}>
          <input className={`${inputCls} min-w-0 flex-1`} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={t('nama anak', 'child name')} aria-label={t('Nama anak baru', 'New child name')} />
          <button type="submit" className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah', 'Add')}</button>
        </form>
      </div>
      <Note>{t('Beri bintang untuk perilaku yang ingin dikuatkan (merapikan mainan, berbagi, antre) dan sebutkan alasannya saat memberi. Papan bisa ditampilkan di layar penuh pada TV kelas atau dicetak kosong untuk ditempeli stiker. Data tersimpan di perangkat ini.', 'Give stars for behaviour you want to encourage (tidying up, sharing, queuing) and say why as you give them. Show the board full screen on a class TV or print it blank for stickers. Data is saved on this device.')}</Note>
    </div>
  )
}
