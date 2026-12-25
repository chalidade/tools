import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Dices, FileSpreadsheet, Image as ImageIcon, MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { BackupBar } from '@/components/tool/BackupBar'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { Field, inputCls, num, rp } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, htmlTable, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'
import { cn } from '@/lib/utils'
import { currentRound, eligible, parseNames, pick, uniqueNames } from '@/tools/undian/draw'
import { deleteGroup, listGroups, newId, periodKey, periodLabel, report, saveGroup, shiftPeriod, totals, type Group, type Kind, type Period } from './kas'

const TOOL = 'kas'

export default function Kas() {
  const t = useT()
  const [groups, setGroups] = useState<Group[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const reload = () => listGroups().then(setGroups)
  useEffect(() => {
    void reload()
  }, [])
  const group = groups.find((g) => g.id === open)

  if (group)
    return (
      <GroupView
        group={group}
        onBack={() => setOpen(null)}
        onChange={async (g) => {
          setGroups((gs) => gs.map((x) => (x.id === g.id ? g : x)))
          await saveGroup(g)
        }}
        onDelete={async () => {
          if (!window.confirm(t(`Hapus "${group.name}" beserta semua catatannya?`, `Delete "${group.name}" and all its records?`))) return
          await deleteGroup(group.id)
          setOpen(null)
          await reload()
        }}
      />
    )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="flex-1 font-semibold">{t('Kas & arisan saya', 'My groups')}</h3>
        <button type="button" onClick={() => setCreating(true)} className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" /> {t('Buat baru', 'New group')}
        </button>
      </div>
      {creating && (
        <NewGroup
          onCancel={() => setCreating(false)}
          onSave={async (g) => {
            await saveGroup(g)
            setCreating(false)
            await reload()
            setOpen(g.id)
          }}
        />
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {groups.map((g) => {
          const tot = totals(g)
          const key = periodKey(g.period)
          const paid = (g.paid[key] ?? []).filter((m) => g.members.includes(m)).length
          return (
            <li key={g.id}>
              <button type="button" onClick={() => setOpen(g.id)} className="w-full rounded-xl border p-4 text-left hover:bg-muted/50">
                <p className="font-semibold">{g.name}</p>
                <p className="text-xs text-muted-foreground">
                  {g.kind === 'arisan' ? 'Arisan' : t('Kas', 'Cash book')} · {g.members.length} {t('anggota', 'members')} · {t('periode ini', 'this period')} {paid}/{g.members.length} {t('bayar', 'paid')}
                </p>
                {g.kind === 'kas' && <p className="mt-2 text-lg font-semibold tabular-nums">{rp(tot.balance)}</p>}
              </button>
            </li>
          )
        })}
      </ul>
      {groups.length === 0 && !creating && <p className="text-sm text-muted-foreground">{t('Belum ada. Buat kas RT, kas kelas, atau arisan.', 'Nothing yet. Create a neighbourhood fund, class fund or arisan.')}</p>}
      <BackupBar
        tool={TOOL}
        hasData={groups.length > 0}
        getData={() => groups}
        onRestore={async (d: Group[]) => {
          for (const g of groups) await deleteGroup(g.id)
          for (const g of d) await saveGroup(g)
          await reload()
        }}
      />
      <p className="text-xs text-muted-foreground">{t('Data hanya tersimpan di browser ini. Bagikan laporan ke grup lewat tombol WhatsApp.', 'Data stays in this browser. Share reports with the group through the WhatsApp button.')}</p>
    </div>
  )
}

function NewGroup({ onCancel, onSave }: { onCancel: () => void; onSave: (g: Group) => void }) {
  const t = useT()
  const [kind, setKind] = useState<Kind>('kas')
  const [name, setName] = useState('')
  const [members, setMembers] = useState('')
  const [dues, setDues] = useState('')
  const [period, setPeriod] = useState<Period>('bulan')
  const list = uniqueNames(parseNames(members))
  const ok = name.trim() && list.length > 0
  return (
    <form
      className="space-y-4 rounded-xl border p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) onSave({ id: newId(), createdAt: Date.now(), name: name.trim(), kind, members: list, dues: num(dues), period, paid: {}, cash: [], draws: [] })
      }}
    >
      <div className="flex flex-wrap gap-6">
        <Segmented
          label={t('Jenis', 'Type')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'kas', label: t('Kas RT / kelas / kantor', 'Group cash fund') },
            { value: 'arisan', label: 'Arisan' },
          ]}
        />
        <Segmented
          label={t('Iuran tiap', 'Dues every')}
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'bulan', label: t('Bulan', 'Month') },
            { value: 'minggu', label: t('Minggu', 'Week') },
          ]}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('Nama', 'Name')} value={name} onChange={setName} numeric={false} placeholder={kind === 'arisan' ? t('Arisan Ibu-ibu RT 05', 'Family arisan') : t('Kas Kelas XI IPA 2', 'Class 11B fund')} />
        <Field label={t('Iuran per orang (Rp)', 'Dues per person (Rp)')} value={dues} onChange={setDues} placeholder="50.000" />
      </div>
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t(`Anggota (satu nama per baris, ${list.length} orang)`, `Members (one name per line, ${list.length})`)}
        <textarea rows={6} value={members} onChange={(e) => setMembers(e.target.value)} className={inputCls} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={!ok} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          {t('Buat', 'Create')}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">
          {t('Batal', 'Cancel')}
        </button>
      </div>
    </form>
  )
}

function reportImage(text: string): Promise<Blob> {
  const W = 1080
  const pad = 64
  const lineH = 44
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const font = (bold: boolean) => `${bold ? '700 ' : ''}30px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`
  // Wrap long lines.
  const lines: { s: string; bold: boolean }[] = []
  for (const raw of text.split('\n')) {
    const bold = /^\*.*\*$/.test(raw)
    const s = raw.replace(/^\*|\*$/g, '')
    ctx.font = font(bold)
    let cur = ''
    for (const w of s.split(' ')) {
      const next = cur ? `${cur} ${w}` : w
      if (ctx.measureText(next).width > W - pad * 2 && cur) {
        lines.push({ s: cur, bold })
        cur = w
      } else cur = next
    }
    lines.push({ s: cur, bold })
  }
  c.width = W
  c.height = pad * 2 + lines.length * lineH + 30
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#16a34a'
  ctx.fillRect(0, 0, W, 12)
  lines.forEach((l, i) => {
    ctx.font = font(l.bold)
    ctx.fillStyle = '#111111'
    ctx.fillText(l.s, pad, pad + 20 + i * lineH)
  })
  if (!PACKAGED) {
    ctx.font = '22px system-ui, sans-serif'
    ctx.fillStyle = '#888888'
    ctx.fillText('lab.covatom.com', pad, c.height - 36)
  }
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/png'))
}

function GroupView({ group: g, onBack, onChange, onDelete }: { group: Group; onBack: () => void; onChange: (g: Group) => void; onDelete: () => void }) {
  const t = useT()
  const loc = locale()
  const [key, setKey] = useState(() => periodKey(g.period))
  const [newMember, setNewMember] = useState('')
  const [cType, setCType] = useState<'in' | 'out'>('out')
  const [cAmount, setCAmount] = useState('')
  const [cNote, setCNote] = useState('')
  const [cDate, setCDate] = useState(todayIso())
  const [winner, setWinner] = useState<string | null>(null)
  const [rolling, setRolling] = useState<string | null>(null)

  const paid = new Set(g.paid[key] ?? [])
  const tot = totals(g)
  const text = report(g, key, loc, rp, t)
  const round = currentRound(g.members, g.draws)
  const pool = eligible(g.members, g.draws, 'arisan', round)

  const toggle = (m: string) => {
    const next = new Set(paid)
    if (next.has(m)) next.delete(m)
    else next.add(m)
    onChange({ ...g, paid: { ...g.paid, [key]: g.members.filter((x) => next.has(x)) } })
  }

  function draw() {
    if (!pool.length) return
    let n = 0
    const timer = window.setInterval(() => {
      setRolling(pool[Math.floor(Math.random() * pool.length)])
      if (++n > 18) {
        window.clearInterval(timer)
        const w = pick(pool)!
        setRolling(null)
        setWinner(w)
        onChange({ ...g, draws: [...g.draws, { name: w, at: Date.now(), round }] })
      }
    }, 80)
  }

  async function exportXlsx() {
    const keys = Object.keys(g.paid).sort()
    await saveXlsx(`${g.name}.xlsx`, [
      { name: t('Iuran', 'Dues'), rows: [[t('Anggota', 'Member'), ...keys.map((k) => periodLabel(g.period, k, loc))], ...g.members.map((m) => [m, ...keys.map((k) => ((g.paid[k] ?? []).includes(m) ? g.dues : null))])], money: keys.map((_, i) => i + 1) },
      { name: t('Kas', 'Cash'), rows: [[t('Tanggal', 'Date'), t('Keterangan', 'Note'), t('Masuk', 'In'), t('Keluar', 'Out')], ...g.cash.map((c) => [c.date, c.note, c.type === 'in' ? c.amount : null, c.type === 'out' ? c.amount : null])], money: [2, 3] },
      ...(g.kind === 'arisan' ? [{ name: 'Arisan', rows: [[t('Putaran', 'Round'), t('Pemenang', 'Winner'), t('Tanggal', 'Date')], ...g.draws.map((d) => [d.round, d.name, new Date(d.at).toLocaleDateString(loc)])] }] : []),
    ])
  }

  function print() {
    printHtml(
      `${g.name} ${periodLabel(g.period, key, loc)}`,
      `<h1>${escapeHtml(g.name)}</h1><p>${escapeHtml(`${t('Laporan', 'Report')} ${periodLabel(g.period, key, loc)} · ${t('iuran', 'dues')} ${rp(g.dues)}`)}</p>${htmlTable(
        [t('Anggota', 'Member'), t('Status', 'Status'), t('Iuran', 'Dues')],
        g.members.map((m) => [m, paid.has(m) ? t('Sudah bayar', 'Paid') : t('Belum', 'Not yet'), paid.has(m) ? g.dues : null]),
        [2],
        [t('Terkumpul', 'Collected'), `${paid.size}/${g.members.length}`, paid.size * g.dues],
      )}${g.cash.length ? `<h2>${escapeHtml(t('Kas masuk & keluar', 'Cash in & out'))}</h2>${htmlTable([t('Tanggal', 'Date'), t('Keterangan', 'Note'), t('Masuk', 'In'), t('Keluar', 'Out')], g.cash.map((c) => [c.date, c.note, c.type === 'in' ? c.amount : null, c.type === 'out' ? c.amount : null]), [2, 3])}` : ''}${g.kind === 'kas' ? `<h2>${escapeHtml(`${t('Saldo kas', 'Balance')}: ${rp(tot.balance)}`)}</h2>` : ''}`,
    )
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {t('Semua kas', 'All groups')}
      </button>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold">{g.name}</h3>
          <p className="text-sm text-muted-foreground">
            {g.kind === 'arisan' ? 'Arisan' : t('Kas', 'Cash book')} · {rp(g.dues)} / {g.period === 'bulan' ? t('bulan', 'month') : t('minggu', 'week')}
            {g.kind === 'arisan' && ` · ${t('pot', 'pot')} ${rp(g.dues * g.members.length)}`}
          </p>
        </div>
        {g.kind === 'kas' && (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">{t('Saldo kas', 'Balance')}</p>
            <p className="text-2xl font-semibold tabular-nums">{rp(tot.balance)}</p>
          </div>
        )}
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <button type="button" aria-label={t('Sebelumnya', 'Previous')} onClick={() => setKey(shiftPeriod(g.period, key, -1))} className="rounded-md border p-1.5 hover:bg-muted">
            <ChevronLeft className="size-4" />
          </button>
          <p className="min-w-40 text-center font-medium">{periodLabel(g.period, key, loc)}</p>
          <button type="button" aria-label={t('Berikutnya', 'Next')} onClick={() => setKey(shiftPeriod(g.period, key, 1))} className="rounded-md border p-1.5 hover:bg-muted">
            <ChevronRight className="size-4" />
          </button>
          <span className="ml-auto text-sm tabular-nums text-muted-foreground">
            {paid.size}/{g.members.length} · {rp(paid.size * g.dues)}
          </span>
        </div>
        <ul className="grid gap-1 sm:grid-cols-2">
          {g.members.map((m) => (
            <li key={m} className="flex items-center gap-2 rounded-lg border px-3 py-2">
              <label className="flex flex-1 cursor-pointer items-center gap-2">
                <input type="checkbox" checked={paid.has(m)} onChange={() => toggle(m)} className="size-5 accent-emerald-600" />
                <span className={cn('text-sm', paid.has(m) && 'font-medium')}>{m}</span>
              </label>
              <button
                type="button"
                aria-label={t(`Hapus ${m}`, `Remove ${m}`)}
                onClick={() => window.confirm(t(`Keluarkan ${m} dari anggota?`, `Remove ${m}?`)) && onChange({ ...g, members: g.members.filter((x) => x !== m) })}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const names = uniqueNames([...g.members, ...parseNames(newMember)])
            if (names.length > g.members.length) onChange({ ...g, members: names })
            setNewMember('')
          }}
        >
          <input value={newMember} onChange={(e) => setNewMember(e.target.value)} placeholder={t('Tambah anggota', 'Add member')} className={`${inputCls} max-w-xs`} />
          <button type="submit" className="rounded-xl border px-3 text-sm hover:bg-muted">
            <Plus className="size-4" />
          </button>
        </form>
      </section>

      {g.kind === 'arisan' && (
        <section className="space-y-3 rounded-xl border p-4">
          <h4 className="font-semibold">{t(`Kocok arisan · putaran ${round}`, `Arisan draw · round ${round}`)}</h4>
          <p className="text-sm text-muted-foreground">
            {t('Belum dapat', 'Not yet won')}: {pool.join(', ') || '-'}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={draw} disabled={!pool.length || rolling !== null} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground disabled:opacity-50">
              <Dices className="size-5" /> {t('Kocok', 'Draw')}
            </button>
            {(rolling || winner) && <p className={cn('text-2xl font-bold', rolling && 'opacity-60')}>{rolling ?? `🎉 ${winner}`}</p>}
          </div>
          {g.draws.length > 0 && (
            <ol className="space-y-0.5 text-sm">
              {[...g.draws].reverse().map((d, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-20 text-muted-foreground">{t(`Putaran ${d.round}`, `Round ${d.round}`)}</span>
                  <span className="flex-1 font-medium">{d.name}</span>
                  <span className="text-xs text-muted-foreground">{new Date(d.at).toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </li>
              ))}
            </ol>
          )}
          {g.draws.length > 0 && (
            <button type="button" onClick={() => window.confirm(t('Batalkan hasil kocokan terakhir?', 'Undo the last draw?')) && onChange({ ...g, draws: g.draws.slice(0, -1) })} className="text-xs text-muted-foreground underline">
              {t('Batalkan kocokan terakhir', 'Undo last draw')}
            </button>
          )}
        </section>
      )}

      <section className="space-y-3 rounded-xl border p-4">
        <h4 className="font-semibold">{t('Kas masuk & keluar', 'Cash in & out')}</h4>
        <div className="flex flex-wrap items-end gap-3">
          <Segmented
            label=""
            value={cType}
            onChange={setCType}
            options={[
              { value: 'out', label: t('Keluar', 'Out') },
              { value: 'in', label: t('Masuk', 'In') },
            ]}
          />
          <Field label={t('Jumlah', 'Amount')} value={cAmount} onChange={setCAmount} className="w-36" />
          <Field label={t('Keterangan', 'Note')} value={cNote} onChange={setCNote} numeric={false} className="min-w-48 flex-1" />
          <Field label={t('Tanggal', 'Date')} type="date" value={cDate} onChange={setCDate} className="w-40" />
          <button
            type="button"
            disabled={!(num(cAmount) > 0)}
            onClick={() => {
              onChange({ ...g, cash: [...g.cash, { id: newId(), date: cDate, type: cType, amount: num(cAmount), note: cNote.trim() }] })
              setCAmount('')
              setCNote('')
            }}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {t('Catat', 'Add')}
          </button>
        </div>
        {g.cash.length > 0 && (
          <ul className="divide-y text-sm">
            {g.cash
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-1.5">
                  <span className="w-24 text-xs text-muted-foreground">{new Date(`${c.date}T00:00:00`).toLocaleDateString(loc, { day: 'numeric', month: 'short' })}</span>
                  <span className="flex-1 truncate">{c.note || '-'}</span>
                  <span className={cn('tabular-nums', c.type === 'in' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
                    {c.type === 'in' ? '+' : '−'}
                    {rp(c.amount)}
                  </span>
                  <button type="button" aria-label={t('Hapus', 'Delete')} onClick={() => onChange({ ...g, cash: g.cash.filter((x) => x.id !== c.id) })} className="rounded p-1 text-muted-foreground hover:bg-muted">
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h4 className="font-semibold">{t('Laporan untuk grup', 'Report for the group')}</h4>
        <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl border bg-muted/40 p-3 text-sm">{text}</pre>
        <div className="flex flex-wrap gap-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-3 py-1.5 text-sm font-medium text-white">
            <MessageCircle className="size-4" /> {t('Kirim ke WhatsApp', 'Send to WhatsApp')}
          </a>
          <CopyButton text={text} label={t('Salin teks', 'Copy text')} variant="outline" />
          <button type="button" onClick={() => void reportImage(text).then((b) => downloadBlob(b, `${g.name} ${periodLabel(g.period, key, loc)}.png`))} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
            <ImageIcon className="size-4" /> {t('Gambar', 'Image')}
          </button>
          <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
            <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
          </button>
          <button type="button" onClick={() => void exportXlsx()} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
            <FileSpreadsheet className="size-4" /> Excel
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-end gap-4 border-t pt-4">
        <Field label={t('Iuran per orang (Rp)', 'Dues per person (Rp)')} value={String(g.dues)} onChange={(v) => onChange({ ...g, dues: num(v) })} className="w-44" />
        <Field label={t('Nama', 'Name')} value={g.name} onChange={(name) => onChange({ ...g, name })} numeric={false} className="w-60" />
        <button type="button" onClick={onDelete} className="pb-2 text-sm text-red-600 underline">
          {t('Hapus kas ini', 'Delete this group')}
        </button>
      </div>
    </div>
  )
}
