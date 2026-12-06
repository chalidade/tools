# @chalidade/sensor-foto

A photo censoring tool for any website: one `<script>` tag, one element. Open a photo, drag boxes or paint with a brush over faces, number plates or ID numbers, choose a black block, pixelation or blur, then save. The photo is redrawn as a new image, so the covered parts are really gone. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Censor Photo](https://lab.covatom.com/sensor-foto/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/sensor-foto@0/dist/element.js"></script>

<censor-photo></censor-photo>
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
censor-photo {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/sensor-foto
```

```js
import '@chalidade/sensor-foto/element' // registers <censor-photo>
```

In React, `<censor-photo theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { pixelateRGBA, blurRGBA, pixelBlock, blurRadius, rectFrom } from '@chalidade/sensor-foto'

// RGBA pixels from a canvas: ctx.getImageData(0, 0, w, h).data
const pixelated = pixelateRGBA(pixels, w, h, pixelBlock(w, 5)) // new array, w × h × 4
const blurred = blurRGBA(pixels, w, h, blurRadius(w, 5))

pixelBlock(1200, 5) // 50 px blocks
blurRadius(1200, 5) // 30 px radius
rectFrom({ x: 50, y: 40 }, { x: 10, y: 10 }) // { kind: 'rect', x: 10, y: 10, w: 40, h: 30 }
```

The effects work on plain RGBA arrays and return a new array, so they also run in Node or a worker. The element draws the effect over the whole picture and keeps it only inside the marked regions (`Region`: a `rect`, or a `brush` with `size` and `points`). `level` is the 1–10 strength slider.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
