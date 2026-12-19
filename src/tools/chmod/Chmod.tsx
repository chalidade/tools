import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { tr, useT } from '@/lib/i18n'
import { fromGrid, octal, parseMode, ROLES, symbolic, toGrid } from './perm'

const PRESETS: { mode: number; id: string; en: string }[] = [
  { mode: 0o644, id: 'File biasa', en: 'Regular file' },
  { mode: 0o755, id: 'Skrip / folder', en: 'Script / folder' },
  { mode: 0o600, id: 'Privat (kunci SSH)', en: 'Private (SSH key)' },
  { mode: 0o700, id: 'Folder privat', en: 'Private folder' },
  { mode: 0o666, id: 'Semua boleh tulis', en: 'World-writable' },
  { mode: 0o777, id: 'Semua akses (hindari)', en: 'Full access (avoid)' },
  { mode: 0o1777, id: 'Folder bersama (/tmp)', en: 'Shared folder (/tmp)' },
]

export default function Chmod() {
  const t = useT()
  const [mode, setMode] = useState(0o755)
  const [text, setText] = useState('755')
  const [recursive, setRecursive] = useState(false)
  const [file, setFile] = useState(() => tr('nama-file', 'file-name'))

  const grid = toGrid(mode)
  const special = mode >> 9
  const apply = (m: number) => {
    setMode(m)
    setText(octal(m))
  }
  const labels = [t('Pemilik (user)', 'Owner (user)'), t('Grup', 'Group'), t('Lainnya (other)', 'Others')]
  const bitNames = [t('Baca (r)', 'Read (r)'), t('Tulis (w)', 'Write (w)'), t('Eksekusi (x)', 'Execute (x)')]
  const specials = [
    { bit: 4, label: 'setuid', hint: t('jalan sebagai pemilik file', 'runs as the file owner') },
    { bit: 2, label: 'setgid', hint: t('jalan sebagai grup file / folder mewariskan grup', 'runs as the file group / folders inherit the group') },
    { bit: 1, label: 'sticky', hint: t('hanya pemilik yang bisa hapus isi folder', 'only the owner can delete entries in a folder') },
  ]
  const o = octal(mode)
  const cmd = `chmod ${recursive ? '-R ' : ''}${o} ${/^[\w./-]*$/.test(file) ? file : `'${file.replace(/'/g, `'\\''`)}'`}`
  const cmdSym = `chmod ${recursive ? '-R ' : ''}${[0, 1, 2]
    .map((i) => 'ugo'[i] + '=' + ((grid[i][0] ? 'r' : '') + (grid[i][1] ? 'w' : '') + (grid[i][2] ? 'x' : '') || ''))
    .join(',')} ${file}`

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="px-3 py-2" />
              {bitNames.map((b) => (
                <th key={b} className="px-3 py-2 font-medium">
                  {b}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROLES.map((r, i) => (
              <tr key={r} className="border-t">
                <th className="px-3 py-2 text-left font-medium whitespace-nowrap">{labels[i]}</th>
                {[0, 1, 2].map((j) => (
                  <td key={j} className="px-3 py-2">
                    <input
                      type="checkbox"
                      className="size-5"
                      aria-label={`${labels[i]} ${bitNames[j]}`}
                      checked={grid[i][j]}
                      onChange={(e) => apply(fromGrid(grid.map((row, a) => row.map((v, b) => (a === i && b === j ? e.target.checked : v))), special))}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {specials.map((s) => (
          <label key={s.label} className="flex items-center gap-2 text-sm" title={s.hint}>
            <input type="checkbox" checked={(special & s.bit) !== 0} onChange={(e) => apply(fromGrid(grid, e.target.checked ? special | s.bit : special & ~s.bit))} />
            {s.label}
          </label>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-xs text-muted-foreground">
          {t('Angka (octal) atau rwx — bisa diketik', 'Octal or rwx — type either')}
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              const m = parseMode(e.target.value)
              if (m !== null) setMode(m)
            }}
            spellCheck={false}
            className="w-full rounded-lg border bg-background px-2 py-1.5 font-mono text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {parseMode(text) === null && <span className="text-destructive">{t('Contoh: 755 atau rwxr-xr-x', 'Example: 755 or rwxr-xr-x')}</span>}
        </label>
        <div className="space-y-1 text-xs text-muted-foreground">
          {t('Simbolik', 'Symbolic')}
          <code className="block rounded-lg border bg-muted/40 px-2 py-2 font-mono text-base text-foreground">{symbolic(mode)}</code>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.mode}
            type="button"
            onClick={() => apply(p.mode)}
            className="rounded-full border px-3 py-1 text-xs transition-colors hover:border-brand-2 hover:text-brand-2"
          >
            <span className="font-mono">{octal(p.mode)}</span> · {t(p.id, p.en)}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            {t('File / folder', 'File / folder')}
            <input value={file} onChange={(e) => setFile(e.target.value)} spellCheck={false} className="w-40 rounded-lg border bg-background px-2 py-1 font-mono text-sm" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={recursive} onChange={(e) => setRecursive(e.target.checked)} />
            {t('Rekursif (-R)', 'Recursive (-R)')}
          </label>
        </div>
        {[cmd, cmdSym].map((c) => (
          <div key={c} className="flex items-center gap-3">
            <code className="min-w-0 flex-1 rounded-lg bg-muted/40 px-3 py-2 text-sm break-all">{c}</code>
            <CopyButton text={c} />
          </div>
        ))}
      </div>
      {(mode & 0o002) !== 0 && (
        <p className="text-sm text-destructive">{t('Siapa pun di server bisa menulis ke file ini. Pastikan memang itu yang dimau.', 'Anyone on the server can write to this. Make sure that is what you want.')}</p>
      )}
    </div>
  )
}
