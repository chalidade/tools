# @chalidade/edit-pdf

A PDF editor for any website: one `<script>` tag, one element. Open a PDF, click on a page and add text, images (a logo, a signature, a stamp), boxes, lines, ticks and freehand drawing, move them around, then save the PDF. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Edit PDF](https://lab.covatom.com/edit-pdf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/edit-pdf@0/dist/element.js"></script>

<edit-pdf></edit-pdf>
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
edit-pdf {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/edit-pdf
```

```js
import '@chalidade/edit-pdf/element' // registers <edit-pdf>
```

In React, `<edit-pdf theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { editPdf, readImage } from '@chalidade/edit-pdf'

const logo = await readImage(pngFile) // PNG or JPEG; other formats become PNG
const blob = await editPdf(pdfFile, [
  { id: 'a', page: 1, color: '#d00000', kind: 'text', x: 50, y: 100, text: 'Approved', size: 28, font: 'sans', bold: true },
  { id: 'b', page: 2, color: '#0000ff', kind: 'rect', x: 40, y: 40, w: 200, h: 80, stroke: 2, fill: false },
  { id: 'c', page: 3, color: '#008000', kind: 'check', x: 300, y: 300, size: 40 },
  { id: 'd', page: 1, color: '#000000', kind: 'draw', points: [[100, 200], [150, 250], [200, 210]], stroke: 3 },
  { id: 'e', page: 1, color: '#000000', kind: 'image', x: 400, y: 40, w: 120, imageId: logo.id },
], [logo])
```

Pages are 1-based. Coordinates are points (1/72 inch) from the top-left corner of the page as it is shown, after any rotation. Text uses the standard PDF fonts (`sans`, `serif`, `mono`), which draw Latin text only: `hasUnsupported(text)` tells you when characters would be dropped. `readImage` needs a browser (it decodes with `createImageBitmap`); `editPdf` also runs in Node. Restriction-only PDFs are opened; password-protected ones throw `LockedPdfError`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
