# @chalidade/kolase

A photo collage maker for any website: one `<script>` tag, one element. Drop 2 to 9 photos, reorder them, pick a grid, vertical or horizontal strip or one big photo, a square, portrait or story frame, the gap, corner radius and background, then save a JPG or PNG. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Photo Collage](https://lab.covatom.com/kolase/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kolase@0/dist/element.js"></script>

<photo-collage></photo-collage>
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
photo-collage {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kolase
```

```js
import '@chalidade/kolase/element' // registers <photo-collage>
```

In React, `<photo-collage theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { computeRects, coverCrop, gridRows, RATIOS } from '@chalidade/kolase'

const [W, H] = RATIOS['4:5'] // [1080, 1350]; also '1:1' and '9:16'
gridRows(5) // [3, 2] photos per row
computeRects('big', 3, 1080, 1080, 12)
// [{ x: 12, y: 12, w: 655, h: 1056 }, { x: 679, y: 12, w: 389, h: 522 }, { x: 679, y: 546, w: 389, h: 522 }]

// draw each photo into its cell, centre-cropped
for (const [i, r] of computeRects('grid', photos.length, W, H, 16).entries()) {
  const p = photos[i] // e.g. an ImageBitmap
  const c = coverCrop(p.width, p.height, r.w, r.h) // coverCrop(4000, 3000, 500, 500) → { sx: 500, sy: 0, sw: 3000, sh: 3000 }
  ctx.drawImage(p, c.sx, c.sy, c.sw, c.sh, r.x, r.y, r.w, r.h)
}
```

`layout` is `grid`, `strip-v`, `strip-h` or `big` (one large photo plus the rest beside it). `gap` is in pixels, between the photos and from the edge. The layout functions are pure and run in Node too.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
