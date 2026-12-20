import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Camera, Eraser, FileDown, ImageDown, LocateFixed, Share2 } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, decodeImage, newCanvas, type DecodedImage } from '@/lib/image'
import { locale, tr, useT } from '@/lib/i18n'

// Proof of delivery: a photo, the time, the GPS fix (only when the courier
// taps for it), the recipient's name and signature, stamped into one JPG
// (or PDF) to send to the shipper or customer. Nothing is uploaded.

interface Fix {
  lat: number
  lon: number
  acc: number
}

const SIG_W = 600
const SIG_H = 220

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  let line = ''
  for (const w of text.split(/\s+/)) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > max && line) {
      out.push(line)
      line = w
    } else line = next
  }
  if (line) out.push(line)
  return out
}

export default function BuktiAntar() {
  const t = useT()
  const [photo, setPhoto] = useState<{ img: DecodedImage; at: number } | null>(null)
  const [f, setF] = useState({ resi: '', name: '', relation: 'penerima', address: '', courier: '', note: '' })
  const [fix, setFix] = useState<Fix | null>(null)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const [signed, setSigned] = useState(false)
  const [preview, setPreview] = useState('')
  const [sigV, setSigV] = useState(0)
  const sig = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)

  const REL: Record<string, [string, string]> = {
    penerima: ['Penerima langsung', 'Recipient'],
    keluarga: ['Keluarga', 'Family member'],
    tetangga: ['Tetangga', 'Neighbour'],
    satpam: ['Satpam / resepsionis', 'Security / reception'],
    lainnya: ['Lainnya', 'Other'],
  }

  const pick = async (file?: File) => {
    if (!file) return
    setError('')
    try {
      const img = await decodeImage(file)
      photo?.img.close()
      setPhoto({ img, at: Date.now() })
    } catch {
      setError(t('Foto tidak bisa dibaca.', 'The photo could not be read.'))
    }
  }
  const locate = () => {
    if (!navigator.geolocation) return setError(t('Perangkat ini tidak punya GPS di browser.', 'This browser has no location access.'))
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setFix({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy })
        setLocating(false)
      },
      () => {
        setError(t('Lokasi tidak didapat. Izinkan akses lokasi lalu coba lagi.', 'No location. Allow location access and try again.'))
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  const pt = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * SIG_W, y: ((e.clientY - r.top) / r.height) * SIG_H }
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    last.current = pt(e)
  }
  const moveSig = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const p = pt(e)
    const ctx = e.currentTarget.getContext('2d')!
    ctx.strokeStyle = '#111827'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
    setSigned(true)
  }
  const clearSig = () => {
    sig.current?.getContext('2d')?.clearRect(0, 0, SIG_W, SIG_H)
    setSigned(false)
    setSigV((v) => v + 1)
  }

  const compose = () => {
    const W = 1080
    const img = photo?.img
    const ph = img ? Math.round((img.height / img.width) * W) : 0
    const photoH = Math.min(ph, 1350)
    const at = photo?.at ?? Date.now()
    const lines: [string, string][] = [
      [tr('Waktu', 'Time'), new Date(at).toLocaleString(locale(), { dateStyle: 'full', timeStyle: 'short' })],
      ...(f.resi ? [[tr('No. resi', 'Tracking no.'), f.resi] as [string, string]] : []),
      [tr('Diterima', 'Received by'), `${f.name || '—'} (${tr(...REL[f.relation])})`],
      ...(f.address ? [[tr('Alamat', 'Address'), f.address] as [string, string]] : []),
      ...(fix ? [[tr('Lokasi', 'Location'), `${fix.lat.toFixed(6)}, ${fix.lon.toFixed(6)} (±${Math.round(fix.acc)} m)`] as [string, string]] : []),
      ...(f.courier ? [[tr('Kurir', 'Courier'), f.courier] as [string, string]] : []),
      ...(f.note ? [[tr('Catatan', 'Note'), f.note] as [string, string]] : []),
    ]
    const probe = newCanvas(10, 10).getContext('2d')!
    probe.font = '30px system-ui, sans-serif'
    const wrapped = lines.map(([k, v]) => [k, wrap(probe, v, W - 300)] as const)
    const textH = wrapped.reduce((a, [, v]) => a + v.length * 40 + 12, 0)
    const sigH = signed ? 260 : 0
    const H = photoH + 110 + textH + sigH + 60
    const c = newCanvas(W, H)
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W, H)
    if (img) {
      // Cover-crop very tall photos to 4:5.
      const sh = (photoH / ph) * img.height
      ctx.drawImage(img.source, 0, (img.height - sh) / 2, img.width, sh, 0, 0, W, photoH)
    }
    let y = photoH + 70
    ctx.fillStyle = '#111'
    ctx.font = 'bold 44px system-ui, sans-serif'
    ctx.fillText(tr('BUKTI SERAH TERIMA PAKET', 'PROOF OF DELIVERY'), 40, y)
    y += 40
    for (const [k, v] of wrapped) {
      ctx.font = '26px system-ui, sans-serif'
      ctx.fillStyle = '#666'
      ctx.fillText(k, 40, y + 30)
      ctx.font = '30px system-ui, sans-serif'
      ctx.fillStyle = '#111'
      v.forEach((l, i) => ctx.fillText(l, 260, y + 30 + i * 40))
      y += v.length * 40 + 12
    }
    if (signed && sig.current) {
      y += 20
      ctx.font = '26px system-ui, sans-serif'
      ctx.fillStyle = '#666'
      ctx.fillText(tr('Tanda tangan', 'Signature'), 40, y + 30)
      ctx.drawImage(sig.current, 260, y, SIG_W, SIG_H)
      ctx.strokeStyle = '#ccc'
      ctx.strokeRect(260, y, SIG_W, SIG_H)
      y += sigH
    }
    ctx.font = '20px system-ui, sans-serif'
    ctx.fillStyle = '#999'
    ctx.fillText('lab.covatom.com', 40, H - 24)
    return c
  }

  useEffect(() => {
    if (!photo) return setPreview('')
    const id = window.setTimeout(() => setPreview(compose().toDataURL('image/jpeg', 0.6)), 250)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, f, fix, signed, sigV])

  const fileBase = `bukti-antar${f.resi ? `-${f.resi.replace(/[^\w-]/g, '')}` : ''}`
  const jpg = async () => canvasBlob(compose(), 'image/jpeg', 0.88)
  const saveJpg = async () => downloadBlob(await jpg(), `${fileBase}.jpg`)
  const savePdf = async () => {
    const c = compose()
    const { jsPDF } = await import('jspdf')
    const w = 148
    const h = (c.height / c.width) * w
    const pdf = new jsPDF({ unit: 'mm', format: [w, h] })
    pdf.addImage(c.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, w, h)
    downloadBlob(pdf.output('blob'), `${fileBase}.pdf`)
  }
  const share = async () => {
    const file = new File([await jpg()], `${fileBase}.jpg`, { type: 'image/jpeg' })
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: t('Bukti serah terima paket', 'Proof of delivery') })
      } catch {
        /* cancelled */
      }
    } else downloadBlob(file, file.name)
  }

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center">
        <Camera className="size-8 text-muted-foreground" />
        <span className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{photo ? t('Ganti foto', 'Retake photo') : t('Foto paket / penerima', 'Photo of parcel / recipient')}</span>
        {photo && <span className="text-xs text-muted-foreground">{new Date(photo.at).toLocaleString(locale())}</span>}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t('Nama penerima', 'Recipient name')} numeric={false} value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Diterima oleh', 'Received by')}
          <select className={inputCls} value={f.relation} onChange={(e) => setF({ ...f, relation: e.target.value })}>{Object.entries(REL).map(([k, v]) => <option key={k} value={k}>{t(v[0], v[1])}</option>)}</select>
        </label>
        <Field label={t('No. resi', 'Tracking no.')} numeric={false} value={f.resi} onChange={(v) => setF({ ...f, resi: v })} />
        <Field label={t('Nama kurir', 'Courier name')} numeric={false} value={f.courier} onChange={(v) => setF({ ...f, courier: v })} />
        <Field label={t('Alamat', 'Address')} numeric={false} value={f.address} onChange={(v) => setF({ ...f, address: v })} className="sm:col-span-2" />
        <Field label={t('Catatan', 'Note')} numeric={false} value={f.note} onChange={(v) => setF({ ...f, note: v })} className="sm:col-span-2" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={locate} disabled={locating} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><LocateFixed className="size-4" />{locating ? t('Mencari lokasi…', 'Locating…') : fix ? t('Perbarui lokasi', 'Update location') : t('Tambahkan lokasi GPS', 'Add GPS location')}</button>
        {fix && <a className="text-sm text-brand-2 underline" href={`https://www.openstreetmap.org/?mlat=${fix.lat.toFixed(6)}&mlon=${fix.lon.toFixed(6)}#map=18/${fix.lat.toFixed(6)}/${fix.lon.toFixed(6)}`} target="_blank" rel="noopener noreferrer">{fix.lat.toFixed(5)}, {fix.lon.toFixed(5)} (±{Math.round(fix.acc)} m)</a>}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between"><p className="text-sm font-medium">{t('Tanda tangan penerima', 'Recipient signature')}</p><button type="button" onClick={clearSig} className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Eraser className="size-3.5" />{t('Hapus', 'Clear')}</button></div>
        <canvas ref={sig} width={SIG_W} height={SIG_H} className="w-full max-w-xl touch-none rounded-xl border bg-white" onPointerDown={down} onPointerMove={moveSig} onPointerUp={() => {
          last.current = null
          setSigV((v) => v + 1)
        }} onPointerCancel={() => (last.current = null)} />
      </div>

      {error && <ErrorNote message={error} />}

      {photo && (
        <div className="space-y-3">
          {preview && <img src={preview} alt={t('Pratinjau bukti antar', 'Proof preview')} className="mx-auto max-h-[28rem] rounded-xl border" />}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={share} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Share2 className="size-4" />{t('Kirim (WA, dll.)', 'Share (WhatsApp, etc.)')}</button>
            <button type="button" onClick={saveJpg} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><ImageDown className="size-4" />JPG</button>
            <button type="button" onClick={savePdf} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><FileDown className="size-4" />PDF</button>
          </div>
        </div>
      )}
      <Note>{t('Waktu diambil saat foto dipilih. Lokasi hanya ditambahkan bila Anda menekan tombolnya. Foto, lokasi dan tanda tangan tidak dikirim ke mana pun kecuali Anda membagikannya.', 'The time is taken when the photo is picked. Location is added only when you tap its button. Nothing is sent anywhere unless you share it.')}</Note>
    </div>
  )
}
