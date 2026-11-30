// Last resort for "compress to N KB": render every page as a JPEG and rebuild
// the PDF from those images, the way a scanned document is stored. Text is no
// longer selectable, so the UI says so. Steps go from sharp to rough; the
// first that fits wins.

import { tr } from '@/lib/i18n'

const STEPS = [
  { dpi: 150, quality: 0.72 },
  { dpi: 130, quality: 0.62 },
  { dpi: 110, quality: 0.55 },
  { dpi: 96, quality: 0.48 },
  { dpi: 80, quality: 0.42 },
  { dpi: 72, quality: 0.36 },
]

/** The smallest result tried when nothing fits, or null when the PDF could not be rendered. */
export async function rasterizeToSize(
  input: Uint8Array,
  target: number,
  onProgress: (stage: string) => void,
): Promise<Uint8Array | null> {
  const { loadPdf } = await import('@/lib/pdf-text')
  const { PDFDocument } = await import('pdf-lib')
  const { task, pdf } = await loadPdf(new File([input as BlobPart], 'in.pdf', { type: 'application/pdf' }))
  try {
    let smallest: Uint8Array | null = null
    for (const [s, { dpi, quality }] of STEPS.entries()) {
      const out = await PDFDocument.create()
      for (let n = 1; n <= pdf.numPages; n++) {
        onProgress(
          tr(
            `Mengubah halaman jadi gambar (${s + 1}/${STEPS.length}): ${n}/${pdf.numPages}…`,
            `Turning pages into images (${s + 1}/${STEPS.length}): ${n}/${pdf.numPages}…`,
          ),
        )
        const page = await pdf.getPage(n)
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: dpi / 72 })
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        // 'print': the display intent waits on requestAnimationFrame and stalls in background tabs.
        await page.render({ canvas, canvasContext: ctx, viewport, intent: 'print' }).promise
        const blob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', quality),
        )
        canvas.width = canvas.height = 0
        page.cleanup()
        const image = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()))
        out.addPage([base.width, base.height]).drawImage(image, { x: 0, y: 0, width: base.width, height: base.height })
      }
      const bytes = await out.save({ useObjectStreams: true })
      if (!smallest || bytes.length < smallest.length) smallest = bytes
      if (bytes.length <= target) return bytes
    }
    return smallest
  } catch {
    return null
  } finally {
    void task.destroy()
  }
}
