// The headless API. The source lives with the site (src/tools/checklist-inspeksi-k3/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  reportPdf,
  type Answer,
  type Item,
  type Report,
} from '@/tools/checklist-inspeksi-k3/report'
export {
  TEMPLATES,
  type TemplateKey,
} from '@/tools/checklist-inspeksi-k3/templates'
