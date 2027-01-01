// Reads a DOCX, PDF or text file into paragraphs for comparison. JSZip and
// pdf.js load only when such a file is opened.

import { tr } from '@/lib/i18n'
import { LockedPdfError, ScannedPdfError, readPdfText } from '@/lib/pdf-text'
import { docxParagraphs, pdfParagraphs, textParagraphs } from './compare'

export class ReadError extends Error {}

export async function readParagraphs(file: File, onProgress?: (done: number, total: number) => void): Promise<string[]> {
  const name = file.name.toLowerCase()
  let paras: string[]
  try {
    if (name.endsWith('.docx')) {
      const { default: JSZip } = await import('jszip')
      const zip = await JSZip.loadAsync(await file.arrayBuffer())
      const xml = await zip.file('word/document.xml')?.async('string')
      if (!xml) throw new ReadError(tr('File .docx ini tidak berisi dokumen Word yang bisa dibaca.', "This .docx doesn't hold a readable Word document."))
      paras = docxParagraphs(xml)
    } else if (name.endsWith('.pdf') || file.type === 'application/pdf') {
      paras = pdfParagraphs(await readPdfText(file, onProgress ?? (() => {})))
    } else if (name.endsWith('.doc')) {
      throw new ReadError(tr('Format .doc lama tidak didukung. Simpan sebagai .docx dulu.', 'The old .doc format is not supported. Save it as .docx first.'))
    } else {
      paras = textParagraphs(await file.text())
    }
  } catch (e) {
    if (e instanceof ReadError) throw e
    if (e instanceof ScannedPdfError)
      throw new ReadError(tr('PDF ini hasil scan (tidak ada teks). Jalankan dulu lewat tool OCR, lalu bandingkan hasilnya.', 'This PDF is a scan (no text layer). Run it through the OCR tool first, then compare the result.'))
    if (e instanceof LockedPdfError) throw new ReadError(tr('PDF ini dikunci password. Buka kuncinya dulu.', 'This PDF is password-protected. Unlock it first.'))
    throw new ReadError(tr('File tidak bisa dibaca. Pastikan tidak rusak.', "Couldn't read that file. Make sure it isn't damaged."))
  }
  if (!paras.length) throw new ReadError(tr('Tidak ada teks di file ini.', 'There is no text in this file.'))
  return paras
}
