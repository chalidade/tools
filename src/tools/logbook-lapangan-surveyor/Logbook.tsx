import { useRef, useState } from 'react'
import { Camera, Crosshair, FileDown, MapPin, Trash2 } from 'lucide-react'
import { Field, Note, dec } from '@/components/tool/Form'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { decodeImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { escapeHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { tr, useT } from '@/lib/i18n'

// Field logbook for surveyors: points with a name, code, coordinates from
// the phone's GPS (with its accuracy) or typed, elevation, a note and a
// small photo → a list kept on the device, exported to CSV (spreadsheets,
// CAD, GIS) or KML (Google Earth, QGIS).

interface Pt { id: string; name: string; code: string; lat: string; lon: string; elev: string; acc: string; note: string; photo: string; time: string }
interface S { project: string; surveyor: string; pts: Pt[] }

const blank = (n: number): Pt => ({ id: rowId(), name: `T${n}`, code: '', lat: '', lon: '', elev: '', acc: '', note: '', photo: '', time: new Date().toISOString() })

async function smallPhoto(f: File) {
  const img = await decodeImage(f)
  const k = Math.min(1, 800 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/jpeg', 0.7)
}

const csvCell = (v: string) => (/[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

export default function Logbook() {
  const t = useT()
  const [s, setS] = useSaved<S>('logbook-lapangan-surveyor', () => ({ project: '', surveyor: '', pts: [] }))
  const [draft, setDraft] = useState<Pt>(() => blank(s.pts.length + 1))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const set = (k: keyof Pt) => (v: string) => setDraft({ ...draft, [k]: v })

  const gps = () => {
    setErr('')
    if (!navigator.geolocation) return setErr(t('Perangkat ini tidak punya GPS di browser.', 'This device has no browser GPS.'))
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBusy(false)
        setDraft((d) => ({ ...d, lat: p.coords.latitude.toFixed(7), lon: p.coords.longitude.toFixed(7), acc: p.coords.accuracy.toFixed(1), elev: d.elev || (p.coords.altitude != null ? p.coords.altitude.toFixed(2) : ''), time: new Date(p.timestamp).toISOString() }))
      },
      (e) => {
        setBusy(false)
        setErr(e.code === 1 ? tr('Izin lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan browser.', 'Location permission denied. Allow location for this site in the browser settings.') : tr('Lokasi belum didapat. Coba di tempat terbuka.', 'Could not get a fix. Try in the open.'))
      },
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 },
    )
  }
  const save = () => {
    if (!draft.lat || !draft.lon) return setErr(t('Isi atau ambil koordinat dulu.', 'Enter or capture coordinates first.'))
    const next = { ...s, pts: [...s.pts, draft] }
    // localStorage holds about 5 MB; refuse before the save would silently fail.
    if (JSON.stringify(next).length > 4_500_000) return setErr(t('Penyimpanan perangkat hampir penuh. Ekspor lalu hapus titik lama atau fotonya.', 'Device storage is nearly full. Export, then delete old points or their photos.'))
    setS(next)
    setDraft(blank(s.pts.length + 2))
    setErr('')
  }
  const header = ['nama', 'kode', 'lintang', 'bujur', 'elevasi_m', 'akurasi_m', 'catatan', 'waktu']
  const csv = () => downloadBlob(new Blob(['\ufeff' + [header.join(','), ...s.pts.map((p) => [p.name, p.code, p.lat, p.lon, p.elev, p.acc, p.note, p.time].map(csvCell).join(','))].join('\n')], { type: 'text/csv' }), `${s.project || 'logbook'}.csv`)
  const kml = () => {
    const body = s.pts.map((p) => `<Placemark><name>${escapeHtml(p.name)}</name><description>${escapeHtml([p.code, p.note, p.elev && `elev ${p.elev} m`, p.acc && `±${p.acc} m`, p.time].filter(Boolean).join(' · '))}</description><Point><coordinates>${dec(p.lon)},${dec(p.lat)},${dec(p.elev)}</coordinates></Point></Placemark>`).join('')
    downloadBlob(new Blob([`<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${escapeHtml(s.project || 'Logbook')}</name>${body}</Document></kml>`], { type: 'application/vnd.google-earth.kml+xml' }), `${s.project || 'logbook'}.kml`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Proyek', 'Project')} numeric={false} value={s.project} onChange={(v) => setS({ ...s, project: v })} />
        <Field label={t('Surveyor', 'Surveyor')} numeric={false} value={s.surveyor} onChange={(v) => setS({ ...s, surveyor: v })} />
      </div>
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{t('Titik baru', 'New point')}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Nama titik', 'Point name')} numeric={false} value={draft.name} onChange={set('name')} />
          <Field label={t('Kode (BM, patok, pohon…)', 'Code (BM, peg, tree…)')} numeric={false} value={draft.code} onChange={set('code')} />
          <Field label={t('Lintang', 'Latitude')} numeric={false} value={draft.lat} onChange={set('lat')} placeholder="-6.2000000" />
          <Field label={t('Bujur', 'Longitude')} numeric={false} value={draft.lon} onChange={set('lon')} placeholder="106.8166000" />
          <Field label={t('Elevasi (m)', 'Elevation (m)')} numeric={false} value={draft.elev} onChange={set('elev')} />
          <Field label={t('Akurasi (m)', 'Accuracy (m)')} numeric={false} value={draft.acc} onChange={set('acc')} />
          <div className="col-span-2"><Field label={t('Catatan', 'Note')} numeric={false} value={draft.note} onChange={set('note')} /></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={gps} disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Crosshair className="size-4" />{busy ? t('Mencari sinyal…', 'Getting a fix…') : t('Ambil GPS', 'Capture GPS')}</button>
          <button type="button" onClick={() => file.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Camera className="size-4" />{draft.photo ? t('Ganti foto', 'Replace photo') : t('Foto', 'Photo')}</button>
          <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { setDraft({ ...draft, photo: await smallPhoto(f) }) } catch { setErr(t('Foto tidak bisa dibuka.', 'Could not open the photo.')) } }} />
          {draft.photo && <img src={draft.photo} alt="" className="h-10 w-14 rounded object-cover" />}
          <button type="button" onClick={save} className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><MapPin className="size-4" />{t('Simpan titik', 'Save point')}</button>
        </div>
        {err && <ErrorNote message={err} />}
      </fieldset>
      {s.pts.length > 0 && (
        <>
          <div className="space-y-2">
            {[...s.pts].reverse().map((p) => (
              <div key={p.id} className="flex items-start gap-3 rounded-lg border p-2 text-sm">
                {p.photo ? <img src={p.photo} alt="" className="h-14 w-20 shrink-0 rounded object-cover" /> : <div className="grid h-14 w-20 shrink-0 place-items-center rounded bg-muted"><MapPin className="size-4 text-muted-foreground" /></div>}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.name} {p.code && <span className="text-xs text-muted-foreground">· {p.code}</span>}</p>
                  <p className="font-mono text-xs tabular-nums">{p.lat}, {p.lon}{p.elev && ` · ${p.elev} m`}{p.acc && ` · ±${p.acc} m`}</p>
                  {p.note && <p className="truncate text-xs text-muted-foreground">{p.note}</p>}
                </div>
                <button type="button" onClick={() => setS({ ...s, pts: s.pts.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={csv} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileDown className="size-4" />CSV ({s.pts.length})</button>
            <button type="button" onClick={kml} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileDown className="size-4" />KML</button>
          </div>
        </>
      )}
      <Note>{t('Titik tersimpan di perangkat ini saja (foto diperkecil ke 800 px); ekspor CSV/KML secara rutin sebagai cadangan. GPS ponsel biasanya meleset 3–10 m dan elevasinya kurang teliti, jadi pakai alat ukur (GNSS geodetik, total station, waterpass) untuk pekerjaan resmi. Halaman harus https agar GPS bisa dipakai.', 'Points are kept on this device only (photos reduced to 800 px); export CSV/KML regularly as a backup. Phone GPS is usually 3–10 m off and its elevation is rough, so use survey instruments (geodetic GNSS, total station, level) for formal work.')}</Note>
    </div>
  )
}
