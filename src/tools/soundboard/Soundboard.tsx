import { useCallback, useEffect, useRef, useState } from 'react'
import { FolderOpen, Mic, Pencil, Square, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { useLang, useT } from '@/lib/i18n'
import { localStore, newId } from '@/lib/local-store'
import { MicTake, canRecord, decodeTrimmed, micError } from '@/lib/mic'
import { BUILTINS, renderBuiltin, type BuiltinId } from './builtin'

type PlayMode = 'once' | 'hold' | 'loop'

interface Btn {
  id: string
  createdAt: number
  name: string
  color: string
  mode: PlayMode
  /** KeyboardEvent.code, e.g. "Digit1". */
  key: string
  builtin?: BuiltinId
  blob?: Blob
  order: number
}

const store = localStore<Btn>('tools-soundboard')
const KEY_ORDER = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP']
const keyLabel = (code: string) => code.replace(/^Digit|^Key/, '')
const COLORS = ['#22c55e', '#ef4444', '#facc15', '#a855f7', '#38bdf8', '#f97316', '#f472b6', '#a3e635']

export default function Soundboard() {
  const t = useT()
  const lang = useLang()
  const stage = useStage({ landscape: false })
  const [buttons, setButtons] = useState<Btn[] | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [playingIds, setPlayingIds] = useState<string[]>([])
  const [rec, setRec] = useState<MicTake | null>(null)
  const [error, setError] = useState('')
  const ctxRef = useRef<AudioContext | null>(null)
  const buffers = useRef(new Map<string, AudioBuffer>())
  const voices = useRef(new Map<string, AudioBufferSourceNode>())
  const fileRef = useRef<HTMLInputElement>(null)

  const ctx = useCallback(() => (ctxRef.current ??= new AudioContext({ latencyHint: 'interactive' })), [])
  useEffect(() => () => void ctxRef.current?.close().catch(() => {}), [])

  // First visit: the built-in buttons. Later: whatever was saved.
  useEffect(() => {
    void store.list().then(async (rows) => {
      if (rows.length) return setButtons(rows.sort((a, b) => a.order - b.order))
      const now = Date.now()
      const made = BUILTINS.map((b, i) => ({ id: newId(), createdAt: now + i, name: lang === 'en' ? b.label[1] : b.label[0], color: b.color, mode: 'once' as PlayMode, key: KEY_ORDER[i], builtin: b.id, order: i }))
      for (const b of made) await store.save(b)
      setButtons(made)
    })
    // Language only names the first set of buttons.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const bufferOf = useCallback(
    async (b: Btn) => {
      const cached = buffers.current.get(b.id)
      if (cached) return cached
      const buf = b.builtin ? await renderBuiltin(b.builtin) : await decodeTrimmed(ctx(), b.blob!)
      buffers.current.set(b.id, buf)
      return buf
    },
    [ctx],
  )

  const stopBtn = useCallback((id: string) => {
    const v = voices.current.get(id)
    if (!v) return
    voices.current.delete(id)
    try {
      v.stop()
    } catch {
      /* ended */
    }
    setPlayingIds((p) => p.filter((x) => x !== id))
  }, [])

  const startBtn = useCallback(
    async (b: Btn) => {
      const c = ctx()
      void c.resume()
      // Pressing a looping or playing button again stops it (once-mode restarts).
      if (voices.current.has(b.id) && b.mode === 'loop') return stopBtn(b.id)
      stopBtn(b.id)
      const buf = await bufferOf(b)
      const src = c.createBufferSource()
      src.buffer = buf
      src.loop = b.mode === 'loop'
      src.connect(c.destination)
      src.onended = () => {
        if (voices.current.get(b.id) === src) {
          voices.current.delete(b.id)
          setPlayingIds((p) => p.filter((x) => x !== b.id))
        }
      }
      src.start()
      voices.current.set(b.id, src)
      setPlayingIds((p) => [...p.filter((x) => x !== b.id), b.id])
    },
    [ctx, bufferOf, stopBtn],
  )

  const release = useCallback(
    (b: Btn) => {
      if (b.mode === 'hold') stopBtn(b.id)
    },
    [stopBtn],
  )

  useEffect(() => {
    if (!buttons) return
    const byKey = new Map(buttons.map((b) => [b.key, b]))
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape') {
        for (const id of voices.current.keys()) stopBtn(id)
        return
      }
      const b = byKey.get(e.code)
      if (!b) return
      e.preventDefault()
      void startBtn(b)
    }
    const up = (e: KeyboardEvent) => {
      const b = byKey.get(e.code)
      if (b) release(b)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [buttons, startBtn, release, stopBtn])

  async function update(id: string, patch: Partial<Btn>) {
    setButtons((bs) => {
      const next = bs!.map((b) => (b.id === id ? { ...b, ...patch } : b))
      const b = next.find((x) => x.id === id)
      if (b) void store.save(b)
      return next
    })
    if (patch.blob) buffers.current.delete(id)
  }

  async function add(blob: Blob, name: string) {
    setError('')
    try {
      await decodeTrimmed(ctx(), blob)
    } catch {
      return setError(t('Suara ini tidak bisa dibuka browser.', "The browser can't open this sound."))
    }
    const used = new Set(buttons?.map((b) => b.key))
    const b: Btn = {
      id: newId(),
      createdAt: Date.now(),
      name: name.slice(0, 24),
      color: COLORS[(buttons?.length ?? 0) % COLORS.length],
      mode: 'once',
      key: KEY_ORDER.find((k) => !used.has(k)) ?? '',
      blob,
      order: (buttons?.length ?? 0) + 1,
    }
    await store.save(b)
    setButtons((bs) => [...(bs ?? []), b])
    setEditing(b.id)
  }

  async function toggleRec() {
    setError('')
    if (rec) {
      const blob = await rec.stop()
      setRec(null)
      await add(blob, t('Rekaman', 'Recording'))
      return
    }
    try {
      setRec(await MicTake.start())
    } catch (e) {
      setError(micError(e))
    }
  }

  async function remove(id: string) {
    stopBtn(id)
    await store.remove(id)
    buffers.current.delete(id)
    setButtons((bs) => bs!.filter((b) => b.id !== id))
    setEditing(null)
  }

  if (!buttons) return null
  const edit = buttons.find((b) => b.id === editing)

  return (
    <div className="space-y-6">
      <Stage stage={stage} title="Soundboard" className="rounded-3xl border bg-card p-3 shadow-xs sm:p-5">
        <div className={cn('grid touch-none grid-cols-2 gap-2 select-none sm:grid-cols-4', stage.full && 'min-h-0 flex-1 auto-rows-fr overflow-auto')}>
          {buttons.map((b) => (
            <div key={b.id} className="relative">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault()
                  void startBtn(b)
                }}
                onPointerUp={() => release(b)}
                onPointerLeave={() => release(b)}
                onPointerCancel={() => release(b)}
                onContextMenu={(e) => e.preventDefault()}
                className={cn(
                  'flex h-24 w-full flex-col items-center justify-center rounded-2xl p-2 text-center font-semibold text-black shadow-sm transition-transform active:scale-[0.97] sm:h-28',
                  stage.full && 'h-full min-h-20',
                  playingIds.includes(b.id) && 'ring-4 ring-foreground',
                )}
                style={{ background: b.color }}
              >
                <span className="line-clamp-2 text-base sm:text-lg">{b.name}</span>
                <span className="mt-1 text-[10px] font-normal opacity-70">
                  {b.key && `${keyLabel(b.key)} · `}
                  {b.mode === 'once' ? t('sekali', 'once') : b.mode === 'hold' ? t('tahan', 'hold') : 'loop'}
                </span>
              </button>
              {!stage.full && (
                <button type="button" onClick={() => setEditing(b.id === editing ? null : b.id)} className="absolute top-1.5 right-1.5 rounded-full bg-black/20 p-1 text-black/70" aria-label={t('Ubah', 'Edit')}>
                  <Pencil className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className={cn('flex-wrap items-center gap-2', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          {canRecord() && (
            <Button variant={rec ? 'destructive' : 'outline'} onClick={() => void toggleRec()}>
              {rec ? <Square /> : <Mic />} {rec ? t('Selesai rekam', 'Stop recording') : t('Rekam tombol baru', 'Record a new button')}
            </Button>
          )}
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <FolderOpen /> {t('Tambah dari file', 'Add from a file')}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            multiple
            hidden
            onChange={async (e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ''
              for (const f of files) await add(f, f.name.replace(/\.[^.]+$/, ''))
            }}
          />
          {playingIds.length > 0 && (
            <Button variant="ghost" onClick={() => [...voices.current.keys()].forEach(stopBtn)}>
              <Square /> {t('Hentikan semua (Esc)', 'Stop all (Esc)')}
            </Button>
          )}
        </div>
      </Stage>
      {error && <ErrorNote message={error} />}

      {edit && (
        <div className="flex flex-wrap items-end gap-3 rounded-3xl border bg-card p-4 shadow-xs">
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Nama', 'Name')}</span>
            <input value={edit.name} maxLength={24} onChange={(e) => void update(edit.id, { name: e.target.value })} className="h-9 w-44 rounded-xl border bg-background px-2 text-sm" />
          </label>
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Mode', 'Mode')}</span>
            <select value={edit.mode} onChange={(e) => void update(edit.id, { mode: e.target.value as PlayMode })} className="h-9 rounded-xl border bg-background px-2 text-sm">
              <option value="once">{t('Sekali (tekan = dari awal)', 'Once (press = from the start)')}</option>
              <option value="hold">{t('Tahan (bunyi selama ditekan)', 'Hold (plays while pressed)')}</option>
              <option value="loop">{t('Loop (tekan lagi untuk berhenti)', 'Loop (press again to stop)')}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Tombol keyboard', 'Keyboard key')}</span>
            <input
              value={keyLabel(edit.key)}
              readOnly
              onKeyDown={(e) => {
                e.preventDefault()
                if (/^(Digit|Key)/.test(e.code)) void update(edit.id, { key: e.code })
                if (e.code === 'Backspace') void update(edit.id, { key: '' })
              }}
              placeholder={t('tekan tombol', 'press a key')}
              className="h-9 w-24 rounded-xl border bg-background px-2 text-center text-sm"
            />
          </label>
          <input type="color" value={edit.color} onChange={(e) => void update(edit.id, { color: e.target.value })} className="h-9 w-10 rounded-lg border" aria-label={t('Warna', 'Colour')} />
          <Button variant="ghost" onClick={() => void remove(edit.id)}>
            <Trash2 /> {t('Hapus tombol', 'Delete button')}
          </Button>
          <Button variant="outline" onClick={() => setEditing(null)}>
            {t('Selesai', 'Done')}
          </Button>
        </div>
      )}

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Tombol efek suara untuk kelas, kuis, siaran, atau acara. Bunyi bawaan (benar, salah, tepuk tangan, drumroll, bel, ba-dum-tss) disintesis sendiri; tambahkan rekamanmu atau file suara sendiri. Tiap tombol bisa diberi nama, warna, mode, dan tombol keyboard (pensil di pojok). Semua tersimpan di browser ini dan jalan offline.',
          'Sound-effect buttons for class, quizzes, streams or events. The built-in sounds (correct, wrong, applause, drumroll, bell, ba-dum-tss) are synthesised; add your own recordings or sound files. Each button can have a name, colour, mode and keyboard key (pencil in the corner). Everything is saved in this browser and works offline.',
        )}
      </p>
    </div>
  )
}
