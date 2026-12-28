# @chalidade/skala-gambar

A drawing scale calculator for any website: one `<script>` tag, one element. Real size to paper size and back, the scale from two lengths, and the largest standard scale that fits A4 to A0. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Drawing Scale Calculator](https://lab.covatom.com/skala-gambar/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/skala-gambar@0/dist/element.js"></script>

<drawing-scale></drawing-scale>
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
drawing-scale {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/skala-gambar
```

```js
import '@chalidade/skala-gambar/element' // registers <drawing-scale>
```

In React, `<drawing-scale theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { PAPERS, UNITS, toPaper, toReal, nearestScale, fitScale } from '@chalidade/skala-gambar'

// Lengths are in millimetres
toPaper(4500, 100)             // 45: a 4.5 m wall at 1:100
toReal(30, 25000) / UNITS.m    // 750: 3 cm on a 1:25,000 map, in metres
nearestScale(90)               // 100

PAPERS[0]                      // { name: 'A4', width: 210, height: 297 }
fitScale(12000, PAPERS[0])     // 50: 12 m fits A4 at 1:50, with a 10 mm margin
```

`fitScale(length, paper, margin)` looks at the long side of the sheet and returns `null` when nothing up to 1:10,000 fits. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
