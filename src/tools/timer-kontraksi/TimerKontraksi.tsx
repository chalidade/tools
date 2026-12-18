import { Trash2 } from 'lucide-react'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { fmtDuration, useNow } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Contraction log: start/stop marks; duration = stop − start, interval =
// start − previous start. Pattern check on the last hour: 5-1-1 (every ≤ 5
// min, lasting ≥ 1 min, for 1 hour), a common "go to the birthing facility" cue.

interface C {
  start: number
  end: number | null
}

export default function TimerKontraksi() {
  const t = useT()
  const [list, setList] = useSaved<C[]>('timer-kontraksi', () => [])
  const running = list.length > 0 && list[list.length - 1].end === null
  const now = useNow(250, running || list.length > 0)

  const toggle = () => {
    const ts = Date.now()
    if (running) setList(list.map((c, i) => (i === list.length - 1 ? { ...c, end: ts } : c)))
    else setList([...list, { start: ts, end: null }])
  }
  const done = list.filter((c) => c.end !== null)
  const hour = done.filter((c) => now - c.start <= 3600_000)
  const intervals = hour.slice(1).map((c, i) => c.start - hour[i].start)
  const avgInt = intervals.length ? intervals.reduce((a, b) => a + b, 0) / intervals.length : NaN
  const avgDur = hour.length ? hour.reduce((a, c) => a + (c.end! - c.start), 0) / hour.length : NaN
  const span = hour.length ? now - hour[0].start : 0
  const rule511 = hour.length >= 6 && avgInt <= 5 * 60_000 && avgDur >= 60_000 && span >= 50 * 60_000
  const mmss = (ms: number) => (Number.isFinite(ms) ? fmtDuration(ms) : '—')
  const time = (ms: number) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div className="space-y-5">
      <button type="button" onClick={toggle} className={`flex h-48 w-full flex-col items-center justify-center rounded-3xl text-center transition active:scale-[0.99] ${running ? 'bg-red-500/15 ring-2 ring-red-500' : 'bg-brand-fill text-brand-ink'}`}>
        <span className="text-2xl font-bold">{running ? t('Kontraksi berhenti', 'Contraction stopped') : t('Kontraksi mulai', 'Contraction started')}</span>
        <span className="mt-1 font-mono text-4xl tabular-nums">{running ? mmss(now - list[list.length - 1].start) : list.length ? `${t('jeda', 'rest')} ${mmss(now - (list[list.length - 1].end ?? now))}` : '00:00'}</span>
      </button>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{t('Rata-rata lama (1 jam)', 'Avg length (1 h)')}</p><p className="text-xl font-semibold tabular-nums">{mmss(avgDur)}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{t('Rata-rata jarak (1 jam)', 'Avg interval (1 h)')}</p><p className="text-xl font-semibold tabular-nums">{mmss(avgInt)}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{t('Kontraksi 1 jam terakhir', 'In the last hour')}</p><p className="text-xl font-semibold">{hour.length}</p></div>
      </div>
      {rule511 && <p className="rounded-xl border border-red-500/50 bg-red-500/10 p-3 text-sm font-medium">{t('Pola 5-1-1 tercapai (tiap ≤ 5 menit, lama ≥ 1 menit, selama 1 jam): saatnya menghubungi bidan / berangkat ke fasilitas kesehatan.', '5-1-1 pattern reached (every ≤ 5 min, ≥ 1 min long, for an hour): time to call the midwife / go to the birthing facility.')}</p>}
      <div className="rounded-xl border p-3 text-sm">
        <p className="mb-1 font-medium">{t('Segera ke fasilitas kesehatan bila:', 'Go to a health facility right away if:')}</p>
        <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
          <li>{t('Keluar air ketuban (cairan bening/hijau) atau darah segar', 'Waters break (clear/green fluid) or bright bleeding')}</li>
          <li>{t('Gerakan janin berkurang', 'Baby moves less')}</li>
          <li>{t('Nyeri hebat terus-menerus, sakit kepala berat, pandangan kabur, kejang', 'Severe constant pain, bad headache, blurred vision, seizure')}</li>
          <li>{t('Kontraksi teratur sebelum usia kehamilan 37 minggu', 'Regular contractions before 37 weeks')}</li>
        </ul>
      </div>
      {list.length > 0 && (
        <div>
          <div className="mb-1 flex items-center justify-between">
            <p className="text-sm font-medium">{t('Catatan', 'Log')}</p>
            <button type="button" onClick={() => confirm(t('Hapus semua catatan?', 'Clear the log?')) && setList([])} className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Trash2 className="size-3.5" /> {t('Hapus', 'Clear')}</button>
          </div>
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs text-muted-foreground"><tr><th className="py-1 text-left font-medium">{t('Mulai', 'Start')}</th><th className="text-right font-medium">{t('Lama', 'Length')}</th><th className="text-right font-medium">{t('Jarak', 'Interval')}</th></tr></thead>
            <tbody>
              {[...list].reverse().slice(0, 30).map((c, i, arr) => {
                const prev = arr[i + 1]
                return <tr key={c.start} className="border-t"><td className="py-1">{time(c.start)}</td><td className="text-right">{c.end ? mmss(c.end - c.start) : '…'}</td><td className="text-right">{prev ? mmss(c.start - prev.start) : '—'}</td></tr>
              })}
            </tbody>
          </table>
        </div>
      )}
      <MedDisclaimer source={t('Aturan 5-1-1 dan tanda bahaya persalinan dari panduan ACOG dan Buku KIA Kemenkes. Ikuti arahan bidan/dokter Anda.', '5-1-1 rule and labour danger signs from ACOG guidance and Indonesia’s MCH handbook. Follow your midwife/doctor.')} />
    </div>
  )
}
