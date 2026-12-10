# @chalidade/word-reader

A Word document viewer for any website: one `<script>` tag, one element. Visitors drop a .docx file and read it laid out as Word pages (page size, margins, headers and footers, tables, images, columns) with zoom, page jump and full screen, without Microsoft Word. The same element also opens PDF, Excel and PowerPoint files. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Word Reader](https://lab.covatom.com/word-reader/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/word-reader@0/dist/element.js"></script>

<word-reader></word-reader>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
word-reader {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/word-reader
```

```js
import '@chalidade/word-reader/element' // registers <word-reader>
```

In React, `<word-reader theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { detectDocument, acceptAll, ACCEPT, DOC_KINDS } from '@chalidade/word-reader'

detectDocument(file) // { kind: 'pdf' | 'docx' | 'xlsx' | 'pptx' }, { legacy: 'doc' | 'xls' | 'ppt' } or null
detectDocument({ name: 'Report.PDF', type: '' })  // { kind: 'pdf' }
detectDocument({ name: 'data.csv', type: '' })    // { kind: 'xlsx' } (CSV opens in the sheet viewer)
detectDocument({ name: 'old.ppt', type: '' })     // { legacy: 'ppt' }: save it as .pptx first
detectDocument({ name: 'a.txt', type: 'text/plain' }) // null

// An <input type="file"> that takes all four formats, docx first:
input.accept = acceptAll('docx')
DOC_KINDS // ['pdf', 'docx', 'xlsx', 'pptx']
```

The element opens any of the four formats; `<word-reader>` only decides which one the drop zone asks for first, so it is the same reader as `<pdf-reader>`, `<word-reader>`, `<excel-reader>` and `<ppt-reader>`. Each format's libraries load only when such a file is opened: PDF.js for PDFs (its worker is inlined as a data URL), docx-preview for Word, ExcelJS for Excel and CSV, pptx-to-html for PowerPoint. Office files are sanitized like the site's converters do, so nothing in a document can load a remote URL or run a script. The old binary `.doc`, `.xls` and `.ppt` formats get a message asking for the modern format. The headless API only sorts files; to turn documents into PDFs or read a workbook's cells in code, use `@chalidade/doc-to-pdf`, `@chalidade/excel-to-pdf` or `@chalidade/ppt-to-pdf`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
