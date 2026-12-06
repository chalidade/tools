# @chalidade/signature-png

A signature-to-PNG tool for any website: one `<script>` tag, one element. Sign on the screen, or open a photo of a signature on paper: the paper is removed, specks are cleaned up, the ink can be recoloured black or blue, and the result is cropped tight and saved as a transparent PNG for documents and e-forms. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Signature to PNG](https://lab.covatom.com/signature-png/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/signature-png@0/dist/element.js"></script>

<signature-png></signature-png>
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
signature-png {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/signature-png
```

```js
import '@chalidade/signature-png/element' // registers <signature-png>
```

In React, `<signature-png theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { extractInk, inkBounds, hexToRgb } from '@chalidade/signature-png'

// RGBA pixels of the photo, changed in place
const img = ctx.getImageData(0, 0, w, h)
extractInk(img.data, w, h, { threshold: 160, soft: 40, minSpeck: 0, color: hexToRgb('#1d4ed8'), fromAlpha: false })
ctx.putImageData(img, 0, 0)
inkBounds(img.data, w, h) // { left, top, right, bottom } of the ink, or null

// a 2×2 example: light paper, dark ink
const d = new Uint8ClampedArray([250, 250, 250, 255, 20, 20, 30, 255, 245, 245, 245, 255, 30, 30, 30, 255])
extractInk(d, 2, 2, { threshold: 160, soft: 40, minSpeck: 0, color: [29, 78, 216], fromAlpha: false })
// d → paper alpha 0, ink [29, 78, 216, 255]
inkBounds(d, 2, 2) // { left: 1, top: 0, right: 1, bottom: 1 }
```

Pixels darker than `threshold` (0–255 luminance) are ink, with a soft edge `soft` steps wide; groups smaller than `minSpeck` pixels are dropped (`removeSpecks`). `color: null` keeps the ink's own colour. For a drawing on a transparent canvas, pass `fromAlpha: true`. Pure functions: they run in Node too.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
