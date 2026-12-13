import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { createZip } from '../zip/zip'
import { groupSimilar } from './dhash'
import type { HashMsg } from './worker'

interface Photo {
  file: File
  hash: string | null
  width: number
  height: number
  url: string
}

const bytes = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

/** The copy worth keeping: most pixels, then biggest file. */
const better = (a: Photo, b: Photo) => b.width * b.height - a.width * a.height || b.file.size - a.file.size

export default function DuplicatePhotos() {
  const t = useT()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [progress, setProgress] = useState<number | null>(null)
  const [level, setLevel] = useState<'same' | 'similar' | 'loose'>('similar')
  const [drop, setDrop] = useState<Set<number>>(new Set())
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const worker = useRef<Worker | null>(null)

  useEffect(
    () => () => {
      worker.current?.terminate()
    },
    [],
  )

  function start(files: File[]) {
    setError('')
    const imgs = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name))
    if (!imgs.length) {
      setError(t('Tidak ada foto di pilihan itu.', 'There are no photos in that selection.'))
      return
    }
    worker.current?.terminate()
    photos.forEach((p) => URL.revokeObjectURL(p.url))
    const list: Photo[] = imgs.map((file) => ({ file, hash: null, width: 0, height: 0, url: URL.createObjectURL(file) }))
    setPhotos(list)
    setDrop(new Set())
    setProgress(0)
    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.current = w
    let n = 0
    w.onmessage = (e: MessageEvent<HashMsg>) => {
      const m = e.data
      if (m.type === 'one') {
        list[m.index] = { ...list[m.index], hash: m.hash, width: m.width, height: m.height }
        n++
        if (n % 5 === 0) setProgress(n / list.length)
      } else {
        setPhotos([...list])
        setProgress(null)
        w.terminate()
      }
    }
    w.onerror = () => {
      setError(t('Gagal membaca foto.', 'Could not read the photos.'))
      setProgress(null)
    }
    w.postMessage({ files: imgs })
  }

  const threshold = level === 'same' ? 0 : level === 'similar' ? 6 : 12
  const groups = useMemo(
    () =>
      progress !== null
        ? []
        : groupSimilar(
            photos.map((p) => p.hash),
            threshold,
          ).map((g) => [...g].sort((a, b) => better(photos[a], photos[b]))),
    [photos, threshold, progress],
  )

  // Default: in each group, keep the best copy and drop the rest.
  useEffect(() => {
    setDrop(new Set(groups.flatMap((g) => g.slice(1))))
  }, [groups])

  const failed = photos.filter((p) => !p.hash).length
  const toKeep = photos.filter((_, i) => !drop.has(i))

  async function save() {
    setSaving(true)
    try {
      downloadBlob(await createZip(toKeep.map((p) => p.file), 'store'), t('foto-disimpan.zip', 'kept-photos.zip'))
    } catch {
      setError(t('Gagal membuat ZIP.', 'Could not build the ZIP.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <FileDrop
        accept="image/*"
        multiple
        label={t('Tarik banyak foto ke sini (atau pilih beberapa)', 'Drop many photos here (or pick several)')}
        busyLabel={progress !== null ? `${t('Menghitung', 'Hashing')} ${Math.round(progress * 100)}%` : undefined}
        onFiles={start}
      />
      {error && <ErrorNote message={error} />}

      {photos.length > 0 && progress === null && (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented
              label={t('Seberapa mirip', 'How similar')}
              value={level}
              options={[
                { value: 'same', label: t('Persis sama', 'Identical') },
                { value: 'similar', label: t('Mirip', 'Similar') },
                { value: 'loose', label: t('Agak mirip', 'Loosely') },
              ]}
              onChange={setLevel}
            />
            <p className="pb-2 text-sm text-muted-foreground">
              {photos.length} {t('foto', 'photos')} · {groups.length} {t('kelompok sama/mirip', 'groups of matches')}
              {failed > 0 && ` · ${failed} ${t('tidak terbaca', 'unreadable')}`}
            </p>
          </div>

          {groups.length === 0 ? (
            <p className="rounded-xl border bg-card p-4 text-sm">{t('Tidak ditemukan foto yang sama atau mirip.', 'No identical or similar photos found.')}</p>
          ) : (
            <div className="space-y-4">
              {groups.map((g, gi) => (
                <div key={gi} className="rounded-xl border bg-card p-3">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    {t('Kelompok', 'Group')} {gi + 1} · {g.length} {t('foto', 'photos')}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {g.map((i) => {
                      const p = photos[i]
                      const keep = !drop.has(i)
                      return (
                        <label key={i} className={`block cursor-pointer space-y-1 rounded-lg border p-1.5 ${keep ? 'border-brand-2' : 'opacity-60'}`}>
                          <img src={p.url} alt={p.file.name} loading="lazy" className="aspect-square w-full rounded object-cover" />
                          <span className="flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={keep}
                              onChange={() =>
                                setDrop((d) => {
                                  const n = new Set(d)
                                  if (n.has(i)) n.delete(i)
                                  else n.add(i)
                                  return n
                                })
                              }
                            />
                            <span className="truncate">{keep ? t('Simpan', 'Keep') : t('Buang', 'Drop')}</span>
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">{p.file.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {p.width}×{p.height} · {bytes(p.file.size)}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={save} disabled={saving || toKeep.length === 0}>
              {saving ? <Loader2 className="animate-spin" /> : <Download />} {t('Unduh yang disimpan', 'Download the kept photos')} ({toKeep.length})
            </Button>
            <p className="text-xs text-muted-foreground">
              {t(
                'Tool ini tidak bisa menghapus file di perangkatmu: foto yang disimpan diunduh sebagai ZIP, lalu hapus folder lama sendiri.',
                'This tool cannot delete files on your device: the photos you keep download as a ZIP, then remove the old folder yourself.',
              )}
            </p>
          </div>
        </>
      )}
      {progress !== null && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> {t('Membandingkan foto…', 'Comparing photos…')}
        </p>
      )}
    </div>
  )
}
