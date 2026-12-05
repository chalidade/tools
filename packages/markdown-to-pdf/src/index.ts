// The headless API. The source lives with the site (src/tools/markdown-to-pdf/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  PAGE_PX,
  renderMarkdown,
  renderHtml,
  pageHtml,
  PAGE_CSS,
  type PageKind,
  type FontKind,
  type PageOptions,
} from '@/tools/markdown-to-pdf/render'
export {
  markdownToDocx,
  type DocxOptions,
} from '@/tools/markdown-to-pdf/docx'
