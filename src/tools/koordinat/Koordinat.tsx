import { useState } from 'react'
import { LocateFixed, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { getLang, useT } from '@/lib/i18n'
import { formats, shareText, speakDecimal, type Fix } from './format'

/** Your position as decimal, DMS, UTM and Plus Code, ready to read to a rescuer. */
export default function Koordinat() {
  const t = useT()
  const id = getLang() === 'id'
  const [fix, setFix] = useState<Fix | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const locate = () => {
    setErr('')
    if (!navigator.geolocation) {
      setErr(t('Browser ini tidak punya GPS.', 'This browser has no geolocation.'))
      return
    }
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBusy(false)
        setFix({ lat: p.coords.latitude, lon: p.coords.longitude, alt: p.coords.altitude, acc: p.coords.accuracy })
      },
      (e) => {
        setBusy(false)
        setErr(e.code === 1 ? t('Izin lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan browser.', 'Location permission denied. Allow location for this site in your browser settings.') : t('Lokasi belum didapat. Coba di tempat terbuka.', 'Could not get a location. Try somewhere with open sky.'))
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  }

  const f = fix ? formats(fix) : null
  const rows: [string, string, string][] = f
    ? [
        [t('Desimal', 'Decimal'), f.decimal, 'lat, lon'],
        [t('Derajat-menit-detik', 'Degrees-minutes-seconds'), f.dms, 'DMS'],
        ['UTM', f.utm, 'WGS84'],
        ['Plus Code', f.plus, 'Open Location Code'],
      ]
    : []

  return (
    <div className="space-y-4">
      <Button size="lg" className="w-full" onClick={locate} disabled={busy}>
        <LocateFixed /> {busy ? t('Mencari lokasi…', 'Finding location…') : fix ? t('Perbarui lokasi', 'Refresh location') : t('Ambil lokasi saya', 'Get my location')}
      </Button>
      {err && <ErrorNote message={err} />}

      {fix && f && (
        <>
          <ul className="divide-y rounded-xl border">
            {rows.map(([label, value, hint]) => (
              <li key={label} className="flex items-center justify-between gap-2 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{label} <span className="opacity-60">· {hint}</span></p>
                  <p className="break-words font-mono text-sm font-semibold">{value}</p>
                </div>
                <CopyButton text={value} />
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl border p-3">
              <p className="text-xs text-muted-foreground">{t('Akurasi GPS', 'GPS accuracy')}</p>
              <p className="text-lg font-semibold">{fix.acc != null ? `± ${Math.round(fix.acc)} m` : '—'}</p>
            </div>
            <div className="rounded-xl border p-3">
              <p className="text-xs text-muted-foreground">{t('Ketinggian', 'Altitude')}</p>
              <p className="text-lg font-semibold">{fix.alt != null ? `${Math.round(fix.alt)} m` : t('tidak tersedia', 'not available')}</p>
            </div>
          </div>
          <CopyButton variant="outline" label={t('Salin semuanya', 'Copy everything')} text={shareText(fix, id)} />

          <div className="rounded-xl border p-3 text-sm">
            <p className="mb-1 flex items-center gap-1.5 font-medium"><Phone className="size-4" /> {t('Membacakan lewat telepon', 'Reading it out over the phone')}</p>
            <p className="font-mono">
              {t('Lintang', 'Latitude')} {fix.lat < 0 ? t('selatan', 'south') : t('utara', 'north')}: {speakDecimal(fix.lat, id)}
              <br />
              {t('Bujur', 'Longitude')} {fix.lon < 0 ? t('barat', 'west') : t('timur', 'east')}: {speakDecimal(fix.lon, id)}
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
              <li>{t('Sebut dulu: "Lintang … selatan/utara, bujur … timur/barat", lalu angkanya satu per satu.', 'Say "Latitude … north/south, longitude … east/west" first, then the digits one by one.')}</li>
              <li>{t('Sebut sistemnya: "WGS84, derajat desimal". Petugas SAR biasanya memakai itu, atau UTM.', 'Name the system: "WGS84, decimal degrees". SAR crews usually use that, or UTM.')}</li>
              <li>{t('Ulangi angkanya, lalu minta petugas mengulangi kembali.', 'Repeat the digits, then ask the operator to read them back.')}</li>
              <li>{t('Sebut akurasi dan patokan terdekat (jembatan, desa, pos).', 'State the accuracy and the nearest landmark (bridge, village, post).')}</li>
            </ol>
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">
        {t(
          'Posisi dibaca di perangkatmu dan tidak dikirim ke mana pun. Akurasi terbaik di tempat terbuka; ketinggian dari GPS sering kurang tepat dan kadang tidak tersedia. Nomor darurat: 112 (umum), 115 (Basarnas).',
          'Your position is read on your device and sent nowhere. Accuracy is best in the open; GPS altitude is often rough and sometimes missing. Emergency numbers: 112 (general), 115 (Basarnas).',
        )}
      </p>
    </div>
  )
}
