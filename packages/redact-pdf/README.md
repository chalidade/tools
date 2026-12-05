# @chalidade/redact-pdf

A PDF redaction tool for any website: one `<script>` tag, one element. Drag boxes over names, numbers or signatures and they are blacked out for real: each marked page is re-rendered as an image with the boxes burned in, so the hidden text cannot be copied or recovered. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Redact PDF](https://lab.covatom.com/redact-pdf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/redact-pdf@0/dist/element.js"></script>

<redact-pdf></redact-pdf>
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
redact-pdf {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/redact-pdf
```

```js
import '@chalidade/redact-pdf/element' // registers <redact-pdf>
```

In React, `<redact-pdf theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { redactPdf, rectFromPoints } from '@chalidade/redact-pdf'

// rects are fractions (0..1) of the page as shown, keyed by 1-based page number
const marks = new Map([[1, [rectFromPoints(0.05, 0.03, 0.6, 0.09)]]])
const blob = await redactPdf(pdfFile, marks, 150, (done, total) => {})
// page 1 is now an image with a black box; pages without marks are left as they were
```

Only marked pages are rasterised (at the DPI you pass); the rest keep their text. `isUsable(rect)` filters out accidental taps. `redactPdf` needs a browser.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
