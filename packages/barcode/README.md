# @chalidade/barcode

A barcode generator for any website: one `<script>` tag, one element. EAN-13, EAN-8, UPC-A, Code 128 and Code 39, with the check digit added or verified, as PNG or SVG, one code or a printable sheet of many. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Barcode Generator](https://lab.covatom.com/barcode/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/barcode@0/dist/element.js"></script>

<barcode-generator></barcode-generator>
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
barcode-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/barcode
```

```js
import '@chalidade/barcode/element' // registers <barcode-generator>
```

In React, `<barcode-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { encodeBarcode, drawBarcode, drawingToSvg } from '@chalidade/barcode'

const r = encodeBarcode('ean13', '590123412345') // check digit added
if (r.ok) {
  const svg = drawingToSvg(drawBarcode(r.code, { module: 2, height: 60, showText: true, quiet: 10 }))
}
```

On bad input `encodeBarcode` returns `{ ok: false, error }` with `error` one of `empty`, `digits`, `length`, `check`, `chars`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
