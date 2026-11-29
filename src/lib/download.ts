import { isNativeApp, saveNative } from '@/lib/native'

/** Saves an in-memory file to the visitor's device. Nothing is uploaded. */
export function downloadBlob(blob: Blob, fileName: string) {
  // The iOS app's web view ignores <a download>: save through the share sheet.
  if (isNativeApp()) {
    void saveNative(blob, fileName)
      .then((saved) => saved && window.dispatchEvent(new Event('tools:saved')))
      .catch(() => {})
    return
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  // The site shows a one-time "buy me a coffee" note after a save (SupportToast); nothing listens inside an embed or package.
  window.dispatchEvent(new Event('tools:downloaded'))
  // Any result taken away (a download here, a share-sheet save or a copy elsewhere): counts a Pro tool's free try (ProGate).
  window.dispatchEvent(new Event('tools:saved'))
  // Revoke after the click has been handled, or some browsers cancel the save.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** "laporan.docx" → "laporan.pdf" */
export function withExtension(name: string, ext: string) {
  return name.replace(/\.[^.]+$/, '') + ext
}
